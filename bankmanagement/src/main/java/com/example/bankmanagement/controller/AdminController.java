package com.example.bankmanagement.controller;

import java.security.Principal;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.bankmanagement.dto.AdminDetails;
import com.example.bankmanagement.dto.ChangeAdminPasswordRequest;
import com.example.bankmanagement.dto.RegisterAdminRequest;
import com.example.bankmanagement.dto.UpdateAdminProfileRequest;
import com.example.bankmanagement.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final AdminService adminService;

	public AdminController(AdminService adminService) {
		this.adminService = adminService;
	}

	@PostMapping("/register")
	public ResponseEntity<AdminDetails> register(@Valid @RequestBody RegisterAdminRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(adminService.register(request));
	}

	@GetMapping("/me")
	public ResponseEntity<AdminDetails> getProfile(Principal principal) {
		return ResponseEntity.ok(adminService.getProfile(principal.getName()));
	}

	@PutMapping("/profile")
	public ResponseEntity<AdminDetails> updateProfile(
			@Valid @RequestBody UpdateAdminProfileRequest request,
			Principal principal) {
		return ResponseEntity.ok(adminService.updateProfile(principal.getName(), request));
	}

	@PutMapping("/password")
	public ResponseEntity<Void> changePassword(
			@Valid @RequestBody ChangeAdminPasswordRequest request,
			Principal principal) {
		adminService.changePassword(principal.getName(), request);
		return ResponseEntity.noContent().build();
	}
}
