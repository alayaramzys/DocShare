package com.prj.DocShare.service;

import com.prj.DocShare.entity.Transaction;
import com.prj.DocShare.entity.User;
import com.prj.DocShare.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public void createTransaction(User user, Double amount, String type) {
        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setAmount(amount);
        transaction.setStatus(type);
        transaction.setDate(LocalDateTime.now());
        transaction.setAmount(amount);

        transactionRepository.save(transaction);
    }

    public List<Transaction> getUserHistory(Long userId) {
        return transactionRepository.findByUserId(userId);
    }
}

