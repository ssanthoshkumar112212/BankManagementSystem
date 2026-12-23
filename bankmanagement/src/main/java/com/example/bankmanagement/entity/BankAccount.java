package com.example.bankmanagement.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

@Entity
@Table(name = "bank_accounts", uniqueConstraints = {
		@UniqueConstraint(name = "uk_bank_accounts_admin_number", columnNames = { "admin_id", "account_number" })
})
public class BankAccount {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long accountId;

	@NotBlank(message = "Account holder name is required")
	@Column(nullable = false)
	private String accountHolderName;

	@NotBlank(message = "Account number is required")
	@Column(nullable = false)
	private String accountNumber;

	@NotBlank(message = "Account type is required")
	@Column(nullable = false)
	private String accountType;

	@NotBlank(message = "Branch name is required")
	@Column(nullable = false)
	private String branchName;

	@NotNull(message = "Balance is required")
	@PositiveOrZero(message = "Balance must be non-negative")
	@Column(nullable = false)
	private Double balance;

	@NotNull(message = "Opening date is required")
	@Column(nullable = false)
	private LocalDate openingDate;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "admin_id")
	@JsonIgnore
	private Admin admin;

	public BankAccount() {
	}

	public Long getAccountId() {
		return accountId;
	}

	public void setAccountId(Long accountId) {
		this.accountId = accountId;
	}

	public String getAccountHolderName() {
		return accountHolderName;
	}

	public void setAccountHolderName(String accountHolderName) {
		this.accountHolderName = accountHolderName;
	}

	public String getAccountNumber() {
		return accountNumber;
	}

	public void setAccountNumber(String accountNumber) {
		this.accountNumber = accountNumber;
	}

	public String getAccountType() {
		return accountType;
	}

	public void setAccountType(String accountType) {
		this.accountType = accountType;
	}

	public String getBranchName() {
		return branchName;
	}

	public void setBranchName(String branchName) {
		this.branchName = branchName;
	}

	public Double getBalance() {
		return balance;
	}

	public void setBalance(Double balance) {
		this.balance = balance;
	}

	public LocalDate getOpeningDate() {
		return openingDate;
	}

	public void setOpeningDate(LocalDate openingDate) {
		this.openingDate = openingDate;
	}

	@JsonIgnore
	public Admin getAdmin() {
		return admin;
	}

	@JsonIgnore
	public void setAdmin(Admin admin) {
		this.admin = admin;
	}
}
