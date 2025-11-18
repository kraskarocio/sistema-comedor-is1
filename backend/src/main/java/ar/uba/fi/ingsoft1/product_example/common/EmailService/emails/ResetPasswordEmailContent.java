package ar.uba.fi.ingsoft1.product_example.common.EmailService.emails;

public class ResetPasswordEmailContent extends EmailContent {

    public ResetPasswordEmailContent(String email, String link) {
        super(email, link);
    }

    @Override
    public String getContent() {
        return "<div style=\"font-family: Arial, sans-serif; color: #333; line-height: 1.5;\">" +
            "<h2 style=\"color: #0056b3;\">Password Reset Request</h2>" +
            "<p>Hello,</p>" +
            "<p>We received a request to reset the password associated with your <strong>FIUBA Comedor</strong> account.</p>" +
            "<p>To proceed, please click the link below:</p>" +
            "<p style=\"margin: 20px 0;\">" +
                "<a href=\"" + link + "\" style=\"background-color: #0056b3; color: #fff; padding: 10px 18px; text-decoration: none; border-radius: 6px;\">Reset Password</a>" +
            "</p>" +
            "<p><strong>⚠ Important:</strong> This link is valid for <strong>15 minutes</strong>. After that, it will expire and you will need to request a new one.</p>" +
            "<p>If you did not request this password reset, you can safely ignore this email. Your current password will remain unchanged.</p>" +
            "<br>" +
            "<p><br>Support Team<br><strong>FIUBA Comedor</strong></p>" +
            "</div>";
    }

    @Override
    public String getSubject() {
        return "Reset your password (FIUBA Comedor)";
    }

}
