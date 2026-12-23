package com.example.bankmanagement.bootstrap;

import java.time.Instant;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.bankmanagement.repository.AdminRepository;
import com.example.bankmanagement.repository.BankAccountRepository;

@Component
@Order(Ordered.LOWEST_PRECEDENCE)
public class OwnershipMigration implements ApplicationRunner {

	private final AdminRepository adminRepository;
	private final BankAccountRepository bankAccountRepository;

	public OwnershipMigration(
			AdminRepository adminRepository,
			BankAccountRepository bankAccountRepository) {
		this.adminRepository = adminRepository;
		this.bankAccountRepository = bankAccountRepository;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		adminRepository.findAll().stream()
				.filter(admin -> admin.getCreatedAt() == null)
				.forEach(admin -> admin.setCreatedAt(Instant.now()));
		adminRepository.flush();
		adminRepository.findFirstByOrderByIdAsc()
				.ifPresent(bankAccountRepository::assignUnownedAccounts);
	}
}
