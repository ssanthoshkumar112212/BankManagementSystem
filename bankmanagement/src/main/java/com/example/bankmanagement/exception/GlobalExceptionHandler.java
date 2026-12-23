package com.example.bankmanagement.exception;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<Map<String, Object>> handleResourceNotFound(ResourceNotFoundException exception) {
		return createErrorResponse(HttpStatus.NOT_FOUND, exception.getMessage());
	}

	@ExceptionHandler(DuplicateAccountNumberException.class)
	public ResponseEntity<Map<String, Object>> handleDuplicateAccountNumber(
			DuplicateAccountNumberException exception) {
		return createErrorResponse(HttpStatus.CONFLICT, exception.getMessage());
	}

	@ExceptionHandler(InvalidCredentialsException.class)
	public ResponseEntity<Map<String, Object>> handleInvalidCredentials(
			InvalidCredentialsException exception) {
		return createErrorResponse(HttpStatus.UNAUTHORIZED, exception.getMessage());
	}

	@ExceptionHandler(EmailAlreadyRegisteredException.class)
	public ResponseEntity<Map<String, Object>> handleDuplicateAdminEmail(
			EmailAlreadyRegisteredException exception) {
		return createErrorResponse(HttpStatus.CONFLICT, exception.getMessage());
	}

	@ExceptionHandler(InvalidRegistrationException.class)
	public ResponseEntity<Map<String, Object>> handleInvalidRegistration(
			InvalidRegistrationException exception) {
		return createErrorResponse(HttpStatus.BAD_REQUEST, exception.getMessage());
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, Object>> handleDataIntegrityViolation(
			DataIntegrityViolationException exception) {
		return createErrorResponse(HttpStatus.CONFLICT,
				"A record with the supplied unique value already exists");
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> handleValidationErrors(
			MethodArgumentNotValidException exception) {
		Map<String, String> validationErrors = new LinkedHashMap<>();
		exception.getBindingResult().getFieldErrors().forEach(error ->
				validationErrors.putIfAbsent(error.getField(), error.getDefaultMessage()));

		Map<String, Object> body = errorBody(HttpStatus.BAD_REQUEST,
				"Request validation failed");
		body.put("validationErrors", validationErrors);
		return ResponseEntity.badRequest().body(body);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, Object>> handleInvalidRequestBody(
			HttpMessageNotReadableException exception) {
		return createErrorResponse(HttpStatus.BAD_REQUEST,
				"Request body is invalid or contains an incorrectly formatted value");
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> handleUnexpectedError(Exception exception) {
		return createErrorResponse(HttpStatus.INTERNAL_SERVER_ERROR,
				"An unexpected server error occurred");
	}

	private ResponseEntity<Map<String, Object>> createErrorResponse(HttpStatus status, String message) {
		return ResponseEntity.status(status).body(errorBody(status, message));
	}

	private Map<String, Object> errorBody(HttpStatus status, String message) {
		Map<String, Object> body = new LinkedHashMap<>();
		body.put("timestamp", Instant.now().toString());
		body.put("status", status.value());
		body.put("error", status.getReasonPhrase());
		body.put("message", message);
		return body;
	}
}
