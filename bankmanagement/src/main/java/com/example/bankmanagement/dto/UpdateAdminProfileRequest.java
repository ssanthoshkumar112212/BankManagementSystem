package com.example.bankmanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateAdminProfileRequest(
		@NotBlank @Size(min = 2, max = 100) String fullName) {
}
