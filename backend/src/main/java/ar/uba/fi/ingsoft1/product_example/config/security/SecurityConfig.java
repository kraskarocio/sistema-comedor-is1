package ar.uba.fi.ingsoft1.product_example.config.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity()
public class SecurityConfig {

    public static final String[] PUBLIC_ENDPOINTS = {
            "/users", "/sessions",
            "/api/users", "/api/sessions"
    };
    private final JwtAuthFilter authFilter;

    @Autowired
    SecurityConfig(JwtAuthFilter authFilter) {
        this.authFilter = authFilter;
    }

    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/swagger-ui/**").permitAll()
                        .requestMatchers("/v3/api-docs/**").permitAll()
                        .requestMatchers(PUBLIC_ENDPOINTS).permitAll()
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/users/**", "/api/users/**").hasAnyRole("ADMIN", "USER")
                        .requestMatchers(HttpMethod.PATCH, "/users/**", "/api/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/users/**", "/api/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/users/me", "/api/users/me").hasRole("USER")
                        .requestMatchers(HttpMethod.PATCH, "/users/employees/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/users/employees/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/users/employees/**").hasRole("ADMIN")
                        .requestMatchers("/ingredients/**", "/api/ingredients/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/category", "/api/category").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/category/**", "/api/category/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/category/**", "/api/category/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/category/**", "/api/category/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/products", "/api/products").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/products/**", "/api/products/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/products/**", "/api/products/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/products/**", "/api/products/**").hasRole("ADMIN")
                        .requestMatchers("/product-ingredients/**", "/api/product-ingredients/**").hasRole("ADMIN")
                        .requestMatchers("/combo-products/**", "/api/combo-products/**").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.POST, "/category/**", "/api/category/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/category/**", "/api/category/**").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.POST, "/combos/**", "/api/combos/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/combos/**", "/api/combos/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/combos/**", "/api/combos/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/combos/**", "/api/combos/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/combos/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/orders/my_orders/**", "/api/orders/my_orders/**")
                        .hasRole("USER")
                        .requestMatchers(HttpMethod.PATCH, "/orders/my_orders/**", "/api/orders/my_orders/**")
                        .hasRole("USER")
                        .requestMatchers(HttpMethod.GET, "/orders", "/api/orders").hasRole("EMPLOYEE")
                        .requestMatchers(HttpMethod.GET, "/orders/*", "/api/orders/*").hasRole("EMPLOYEE")
                        .requestMatchers(HttpMethod.PUT, "/orders/**", "/api/orders/**").hasRole("EMPLOYEE")
                        .requestMatchers(HttpMethod.PATCH, "/orders/**", "/api/orders/**").hasRole("EMPLOYEE")
                        .requestMatchers(HttpMethod.POST, "/orders", "/api/orders").hasRole("USER")
                        .requestMatchers(HttpMethod.GET, "/combos/**", "/api/combos/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/brands", "/api/brands").hasRole("ADMIN")
                        .requestMatchers("/brands/**", "/api/brands/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/products/**", "/api/products/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/promotions/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/promotions/price-cart", "api/promotions/price-cart")
                        .hasRole("USER")
                        .requestMatchers(HttpMethod.PUT, "/promotions/**", "/api/promotions/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/promotions/**", "/api/promotions/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/promotions/**", "/api/promotions/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/promotions/**", "/api/promotions/**").hasRole("ADMIN")
                        .requestMatchers("/password-reset/**", "/api/password-reset/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/activation", "/api/activation").permitAll()
                        .anyRequest().denyAll())
                .sessionManagement(sessionManager -> sessionManager
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(authFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    @Bean
    UrlBasedCorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("*"));
        configuration.setAllowedMethods(List.of("*"));
        configuration.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
