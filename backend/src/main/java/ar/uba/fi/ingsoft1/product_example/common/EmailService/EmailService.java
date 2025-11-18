package ar.uba.fi.ingsoft1.product_example.common.EmailService;

import com.resend.Resend;
import com.resend.services.emails.model.SendEmailRequest;

import ar.uba.fi.ingsoft1.product_example.common.EmailService.emails.EmailContent;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final Resend resend;

    public EmailService(@Value("${resend.api.key}") String apiKey) {
        this.resend = new Resend(apiKey);
    }

    public void sendEmail(EmailContent emailContent) {

        SendEmailRequest request = SendEmailRequest.builder()
                .from("FIUBA Comedor <onboarding@resend.dev>")
                .to(emailContent.getEmail())
                .subject(emailContent.getSubject())
                .html(emailContent.getContent())
                .build();
        resend.emails().send(request);
    }
}
