package com.example.bankmanagement.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.bankmanagement.dto.AdminDetails;
import com.example.bankmanagement.dto.ChangeAdminPasswordRequest;
import com.example.bankmanagement.dto.RegisterAdminRequest;
import com.example.bankmanagement.dto.UpdateAdminProfileRequest;
import com.example.bankmanagement.entity.Admin;
import com.example.bankmanagement.exception.EmailAlreadyRegisteredException;
import com.example.bankmanagement.exception.InvalidCredentialsException;
import com.example.bankmanagement.exception.InvalidRegistrationException;
import com.example.bankmanagement.exception.ResourceNotFoundException;
import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.repository.BankAccountRepository;

@Service
public class AdminService {

	private final AdminRepository adminRepository;
	private final BankAccountRepository bankAccountRepository;
	private final PasswordEncoder passwordEncoder;

	public AdminService(
			AdminRepository adminRepository,
			BankAccountRepository bankAccountRepository,
			PasswordEncoder passwordEncoder) {
		this.adminRepository = adminRepository;
		this.bankAccountRepository = bankAccountRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public AdminDetails register(RegisterAdminRequest request) {
		String email = normalizeEmail(request.email());
		if (adminRepository.existsByEmail(email)) {
			throw new EmailAlreadyRegisteredException(email);
		}
		if (!request.password().equals(request.confirmPassword())) {
			throw new InvalidRegistrationException("Password and confirmation do not match");
		}
		String fullName = request.fullName().trim();
		validateFullName(fullName);
		validatePassword(request.password());

		Admin admin = adminRepository.saveAndFlush(new Admin(
				email,
				fullName,
				passwordEncoder.encode(request.password())));
		Admin firstAdmin = adminRepository.findFirstByOrderByIdAsc()
				.orElseThrow(() -> new IllegalStateException("The new administrator was not persisted"));
		bankAccountRepository.assignUnownedAccounts(firstAdmin);
		return toDetails(admin);
	}

	@Transactional(readOnly = true)
	public AdminDetails getProfile(String email) {
		return toDetails(findAdmin(email));
	}

	@Transactional
	public AdminDetails updateProfile(String email, UpdateAdminProfileRequest request) {
		Admin admin = findAdmin(email);
		String fullName = request.fullName().trim();
		validateFullName(fullName);
		admin.setFullName(fullName);
		return toDetails(adminRepository.save(admin));
	}

	@Transactional
	public void changePassword(String email, ChangeAdminPasswordRequest request) {
		Admin admin = findAdmin(email);
		if (!passwordEncoder.matches(request.currentPassword(), admin.getPasswordHash())) {
			throw new InvalidCredentialsException();
		}
		if (!request.newPassword().equals(request.confirmPassword())) {
			throw new InvalidRegistrationException("New password and confirmation do not match");
		}
		validatePassword(request.newPassword());
		admin.setPasswordHash(passwordEncoder.encode(request.newPassword()));
		adminRepository.save(admin);
	}

	private Admin findAdmin(String email) {
		return adminRepository.findByEmail(normalizeEmail(email))
				.orElseThrow(() -> new ResourceNotFoundException("Administrator account was not found"));
	}

	private AdminDetails toDetails(Admin admin) {
		return new AdminDetails(admin.getId(), admin.getEmail(), admin.getFullName());
	}

	private void validatePassword(String password) {
		if (password.length() < 12 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new InvalidRegistrationException(
					"Password must contain at least 12 characters and no more than 72 UTF-8 bytes");
		}
	}

	private void validateFullName(String fullName) {
		if (fullName.length() < 2 || fullName.length() > 100) {
			throw new InvalidRegistrationException("Full name must contain between 2 and 100 characters");
		}
	}

	private String normalizeEmail(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}
}
