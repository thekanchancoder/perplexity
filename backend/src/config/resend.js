import { Resend } from "resend";

const verifyResend = new Resend(
    process.env.RESEND_API_KEY
);

export default verifyResend;
