
import nodemailer from "nodemailer";
import "dotenv/config";

// Create transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: process.env.GOOGLE_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    },
});

// Verify transporter
transporter.verify((error, success) => {
    if (error) {
        console.error("Email connection failed:", error);
    } else {
        console.log("Email server is ready to send messages");
    }
});

// Send Email Function
export const sendEmail = async ({ to, subject, text="", html }) => {
    try {
        console.log("Email recipient:", to);

        const mailOptions = {
            from: process.env.GOOGLE_USER,
            to,
            subject,
            text,
            html,
        };

        const info = await transporter.sendMail(mailOptions);

        console.log("Email sent successfully:", info.messageId);

        return info;

    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
};
