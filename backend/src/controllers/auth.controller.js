import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";
import { sendEmail } from "../services/mail.service.js"
import verifyResend from "../config/resend.js";


export async function register(req, res) {
    const { email, password, username } = req.body;

    const isUserAlreadyExitsts = await userModel.findOne({
        $or: [{ email }, { username }]
    })

    if (isUserAlreadyExitsts) {
        return res.status(400).json({
            message: "user with email or username already exists ",
            success: false,
            err: 'user already exists '
        });
    }

    const user = await userModel.create({ username, email, password })

    const emailVerificationToken = jwt.sign({
        email: user.email,
    }, process.env.JWT_SECRET)





    await sendEmail({
        to: email,
        subject: "welcome to perplexity",


        html: `
  <p>Hi ${username},</p>
  <br />

  <p>Thank you for registering at Perplexity.</p>

  <p>Please verify your email address by clicking the link below:</p>

  <a href="http://localhost:3000/api/auth/verify-email?token=${emailVerificationToken}">
    Verify Email
  </a>

  <br /><br />

  <p>Regards,</p>
  <p>Perplexity Team</p>
`})


    res.status(201).json({
        message: "user registered successfully",
        success: true,
        user: {
            id: user._id,
            email: user.email,
            username: user.username
        }
    })

}


export async function login(req, res) {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await userModel.findOne({ 
            email: email ? email.trim().toLowerCase() : "" 
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email and password",
                success: false
            });
        }

        // Compare password
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Invalid email and password",
                success: false
            });
        }

        // Check email verification
        if (!user.verified) {
            return res.status(400).json({
                message: "Please verify your email before login",
                success: false
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                username: user.username
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Set cookie
        res.cookie("token", token);

        // Send response
        return res.status(200).json({
            message: "Login successfully",
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.log("Login Error:", error);

        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}



export async function getMe(req, res) {
    try {
        const userId = req.user.id;

        const user = await userModel
            .findById(userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false,
                err: "User not found"
            });
        }

        return res.status(200).json({
            message: "User details fetched successfully",
            success: true,
            user
        });

    } catch (error) {
        console.log("GetMe Error:", error);

        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
}




export async function verifyEmail(req, res) {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                message: "Verification token is required",
                success: false
            });
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await userModel.findOne({
            email: decodedToken.email
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        // Update verification status
        user.verified = true;

        // Save changes in MongoDB
        await user.save();

        const html = `
            <h1>Your Email Verified Successfully!</h1>
            <p>Your email has been verified.</p>
            <p>You can now login to your account.</p>
            <a href="http://localhost:3000/login">
                Go to Login
            </a>
        `;

        return res.send(html);

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(400).json({
            message: "Invalid or expired verification token",
            success: false,
            err: error.message
        });
    }
}





export async function resend(req, res) {
    try {
        const { email } = req.body;

        // Check email
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        // Find user
        const user = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Already verified check
        if (user.verified) {
            return res.status(400).json({
                success: false,
                message: "Email already verified. Please login."
            });
        }

        // Generate new verification token
        const token = jwt.sign(
            { email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        // Verification link with fallback if BACKEND_URL is not set
        const backendUrl = process.env.BACKEND_URL || "http://localhost:3000";
        const verificationLink =
            `${backendUrl}/api/auth/verify-email?token=${token}`;

        // Send email
        const { data, error } = await verifyResend.emails.send({
            from: "Your App <onboarding@resend.dev>",
            to: user.email,
            subject: "Resend Email Verification",

            html: `
                <div style="font-family: Arial; padding: 30px; text-align: center;">

                    <h2>Verify Your Email</h2>

                    <p>Click below to verify your email address.</p>

                    <a href="${verificationLink}"
                       style="
                           display: inline-block;
                           padding: 12px 25px;
                           background: #2563eb;
                           color: white;
                           text-decoration: none;
                           border-radius: 6px;
                       ">
                        Verify Email
                    </a>

                    <p>This link expires in 10 minutes.</p>

                </div>
            `
        });

        if (error) {
            console.log("Email Error:", error);

            return res.status(500).json({
                success: false,
                message: "Email could not be sent"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Verification email sent successfully"
        });

    } catch (error) {
        console.log("Resend Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}








