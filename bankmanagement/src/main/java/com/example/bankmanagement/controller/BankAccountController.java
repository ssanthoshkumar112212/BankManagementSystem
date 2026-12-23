package com.example.bankmanagement.controller;

import java.security.Principal;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.bankmanagement.entity.BankAccount;
import com.example.bankmanagement.service.BankAccountService;

@RestController
@RequestMapping("/api/accounts")
public class BankAccountController {

	private final BankAccountService bankAccountService;

	public BankAccountController(BankAccountService bankAccountService) {
		this.bankAccountService = bankAccountService;
	}

	@PostMapping
	public ResponseEntity<BankAccount> createAccount(
			@Valid @RequestBody BankAccount account,
			Principal principal) {
		BankAccount createdAccount = bankAccountService.createAccount(account, principal.getName());
		return ResponseEntity.status(HttpStatus.CREATED).body(createdAccount);
	}

	@GetMapping
	public ResponseEntity<List<BankAccount>> getAllAccounts(Principal principal) {
		return ResponseEntity.ok(bankAccountService.getAllAccounts(principal.getName()));
	}

	@GetMapping("/{id}")
	public ResponseEntity<BankAccount> getAccountById(@PathVariable Long id, Principal principal) {
		return ResponseEntity.ok(bankAccountService.getAccountById(id, principal.getName()));
	}

	@PutMapping("/{id}")
	public ResponseEntity<BankAccount> updateAccount(
			@PathVariable Long id,
			@Valid @RequestBody BankAccount accountDetails,
			Principal principal) {
		return ResponseEntity.ok(bankAccountService.updateAccount(id, accountDetails, principal.getName()));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteAccount(@PathVariable Long id, Principal principal) {
		bankAccountService.deleteAccount(id, principal.getName());
		return ResponseEntity.noContent().build();
	}
}
