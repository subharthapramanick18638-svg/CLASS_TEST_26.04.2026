const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const generatePassword = require('../utils/GeneratePassword');
const transporter = require("../config/EmailConfig")



class UserAuthController {

    async AdminRegister(req, res) {
        try {
            const { name, email } = req.body

            if (!name || !email) {
                return res.status(400).json({ status: false, message: 'All fields are required' })
            }
            const exsistUser = await User.findOne({ email })
            if (exsistUser) {
                return res.status(400).json({ status: false, message: 'User already exsist' })
            }
            const salt = await bcrypt.genSalt(6)
            const password = generatePassword()
            const hashPassword = await bcrypt.hash(password, salt)
            const user = await User.create({
                name,
                email,
                password: hashPassword
            })
            await transporter.sendMail({
                from: process.env.EMAIL_FROM,
                to: user.email,
                subject: "Your Login Credentials",
                text: `
            Hello ${name},
            
            Your account has been created.
            
            Email: ${email}
            Password: ${password}
            
            Please login and change your password.
            
            Thanks
                `
            })
            return res.status(200).json({
                status: true,
                message: 'Registered successfull and password send your mailbox',
                data: user
            })


        } catch (error) {
            return res.status(500).json({ status: false, message: error.message })
        }
    }

    async Userlogin(req, res) {
        try {
            const { email, password } = req.body

            if (!email || !password) {
                return res.status(400).json({ status: false, message: 'All fields are required' })
            }
            const user = await User.findOne({ email })
            if (!user) {
                return res.status(400).json({ status: false, message: 'User does not exsist' })
            }
            const isMatch = await bcrypt.compare(password, user.password)
            if (!isMatch) {
                return res.status(400).json({ status: false, message: 'Password does not match' })
            }

            //token
            const token = jwt.sign({
                id: user._id,
                name: user.name,
                email: user.email,
                password: user.password
            }, process.env.JWT_SECRET || 'SECRET', { expiresIn: '1h' })

            if (!token) {
                return res.status(400).json({ status: false, message: 'token are not created' })
            }

            return res.status(200).json({
                status: true,
                message: 'User logged successfully and change the password',
                user: {
                    isFirstLogin: user.isFirstLogin
                },
                token: token
            })
        } catch (error) {
            return res.status(500).json({ status: false, message: error.message })
        }
    }
async ChangePassword(req, res) {
    const { password } = req.body;

    if (!password) {
        return res.status(400).json({
            status: false,
            message: "Password is required"
        });
    }

    try {
        // 1. Get user first
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                status: false,
                message: "User not found"
            });
        }

        // 2. Compare old password
        const isSame = await bcrypt.compare(password, user.password);

        if (isSame) {
            return res.status(400).json({
                status: false,
                message: "New password cannot be same as old password"
            });
        }

        // 3. Hash new password
        const hashed = await bcrypt.hash(password, 10);

        // 4. Update password
        user.password = hashed;
        user.isFirstLogin = false;

        await user.save();

        return res.status(200).json({
            status: true,
            message: "Password updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
}
    async UserDashboard(req, res) {
        try {
            return res.status(200).json({
                status: true,
                message: "welcome to the Dashboard",
                user: req.user
            });
        } catch (error) {
            return res.status(500).json({ status: false, message: error.message });
        }
    }
}


module.exports = new UserAuthController