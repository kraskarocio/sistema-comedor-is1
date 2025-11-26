package ar.uba.fi.ingsoft1.product_example.common.EmailService.emails;

public class ActivateAccountEmailContent extends EmailContent {

    public ActivateAccountEmailContent(String email, String link) {
        super(email, link);
    }

    @Override
    public String getContent() {
        return "<div style=\"font-family: Arial, sans-serif; color: #333; line-height: 1.5;\">" +
            "<h2 style=\"color: #0056b3;\">Account Activation Request</h2>" +
            "<p>Hello,</p>" +
            "<p>Welcome to <strong>FIUBA Comedor</strong>!</p>" +
            "<p>To validate your account, please click the link below:</p>" +
            "<p style=\"margin: 20px 0;\">" +
                "<a href=\"" + link + "\" style=\"background-color: #0056b3; color: #fff; padding: 10px 18px; text-decoration: none; border-radius: 6px;\">Activate Account</a>" +
            "</p>" +
            "<p><strong>⚠ Important:</strong> This link is valid for <strong>1 day</strong> after that, the link will expire and you will need to request a new one.</p>" +
            "<br>" +
            "<p><br>Support Team<br><strong>FIUBA Comedor</strong></p>" +
            "</div>";
    }

    @Override
    public String getSubject() {
        return "Activate your account (FIUBA Comedor)";
    }

}
