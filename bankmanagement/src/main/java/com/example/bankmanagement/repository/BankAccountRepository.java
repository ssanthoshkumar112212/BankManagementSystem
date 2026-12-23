package com.example.bankmanagement.repository;

import java.util.Optional;
import java.util.List;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.bankmanagement.entity.Admin;
import com.example.bankmanagement.entity.BankAccount;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {

	boolean existsByAdmin_IdAndAccountNumber(Long adminId, String accountNumber);

	Optional<BankAccount> findByAdmin_IdAndAccountNumber(Long adminId, String accountNumber);

	List<BankAccount> findAllByAdmin_Id(Long adminId);

	Optional<BankAccount> findByAccountIdAndAdmin_Id(Long accountId, Long adminId);

	@Modifying
	@Query("update BankAccount account set account.admin = :admin where account.admin is null")
	int assignUnownedAccounts(@Param("admin") Admin admin);
}
