package ar.uba.fi.ingsoft1.product_example.user.password_reset;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendPasswordResetEmail(String email, String link) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Reset your password (FIUBA Comedor)");
        message.setText("✨ Click the link to reset your password: " + link);
        mailSender.send(message);
    }
}
