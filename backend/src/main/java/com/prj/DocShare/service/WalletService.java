package com.prj.DocShare.service;

import com.prj.DocShare.entity.User;
import com.prj.DocShare.entity.Document;
import com.prj.DocShare.entity.Wallet;
import com.prj.DocShare.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;

    // Reward for uploading
    @Transactional
    public void uploadReward(User user) {
        double rewardAmount = 0.33;
        Wallet wallet = user.getWallet();
        if (wallet == null) {
            // Create wallet if it doesn't exist
            wallet = new Wallet();
            wallet.setUser(user);
            wallet.setBalance(0.0);
            user.setWallet(wallet);
        }
        wallet.setBalance(wallet.getBalance() + rewardAmount);
        walletRepository.save(wallet);
    }

    // Purchase document access
    @Transactional
    public void payDocAccess(User user, Double price) {
        Wallet wallet = user.getWallet();
        if (wallet == null) {
            throw new RuntimeException("No wallet found for user");
        }
        if (wallet.getBalance() < price) {
            throw new RuntimeException("Crédits insuffisants. Veuillez recharger votre compte.");
        }
        wallet.setBalance(wallet.getBalance() - price);
        walletRepository.save(wallet);
    }

    public Wallet addFunds(Long walletId, Double amount) {
        Wallet wallet = walletRepository.findById(walletId).orElseThrow(() ->
            new RuntimeException("Wallet not found"));
        wallet.setBalance(wallet.getBalance() + amount);
        return walletRepository.save(wallet);
    }
}
