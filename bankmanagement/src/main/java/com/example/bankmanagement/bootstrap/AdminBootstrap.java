package com.example.bankmanagement.bootstrap;

import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.bankmanagement.entity.Admin;
import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.service.AuthService;

@Component
public class AdminBootstrap implements ApplicationRunner {

	private final AdminRepository adminRepository;
	private final PasswordEncoder passwordEncoder;
	private final String email;
	private final String name;
	private final String password;

	public AdminBootstrap(
			AdminRepository adminRepository,
			PasswordEncoder passwordEncoder,
			@Value("${app.admin.email:}") String email,
			@Value("${app.admin.name:Bank Administrator}") String name,
			@Value("${app.admin.password:}") String password) {
		this.adminRepository = adminRepository;
		this.passwordEncoder = passwordEncoder;
		this.email = email;
		this.name = name;
		this.password = password;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (adminRepository.count() > 0) {
			return;
		}
		if (email.isBlank() || password.isBlank()) {
			return;
		}
		int passwordBytes = password.getBytes(StandardCharsets.UTF_8).length;
		if (password.length() < 12 || passwordBytes > 72) {
			throw new IllegalStateException(
					"ADMIN_PASSWORD must contain at least 12 characters and no more than 72 UTF-8 bytes");
		}

		String normalizedEmail = AuthService.normalizeEmail(email);
		adminRepository.save(new Admin(
				normalizedEmail,
				name.isBlank() ? "Bank Administrator" : name.trim(),
				passwordEncoder.encode(password)));
	}
}
