package com.example.bankmanagement.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.bankmanagement.dto.AdminDetails;
import com.example.bankmanagement.dto.LoginRequest;
import com.example.bankmanagement.dto.LoginResponse;
import com.example.bankmanagement.entity.Admin;
import com.example.bankmanagement.exception.InvalidCredentialsException;
import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.security.JwtService;

@Service
public class AuthService {

	private final AdminRepository adminRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(
			AdminRepository adminRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService) {
		this.adminRepository = adminRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	public LoginResponse login(LoginRequest request) {
		if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new InvalidCredentialsException();
		}
		String email = normalizeEmail(request.email());
		Admin admin = adminRepository.findByEmail(email)
				.filter(candidate -> passwordEncoder.matches(request.password(), candidate.getPasswordHash()))
				.orElseThrow(InvalidCredentialsException::new);

		return new LoginResponse(
				jwtService.generateToken(admin.getEmail()),
				"Bearer",
				new AdminDetails(admin.getId(), admin.getEmail(), admin.getName()));
	}

	public static String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}
}
