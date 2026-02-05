package com.prj.DocShare.service;

import com.prj.DocShare.entity.User;
import com.prj.DocShare.entity.Wallet;
import com.prj.DocShare.repository.UserRepository;
import com.prj.DocShare.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;

    @Transactional
    public User register(User user) {
        if (existsByEmail(user.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé.");
        }

        // Save user first
        User savedUser = userRepository.save(user);
        
        // Create Wallet for the user
        Wallet wallet = new Wallet();
        wallet.setBalance(0.0);
        wallet.setUser(savedUser);
        
        // Save wallet
        Wallet savedWallet = walletRepository.save(wallet);
        
        // Update user with wallet reference
        savedUser.setWallet(savedWallet);
        
        return userRepository.save(savedUser);
    }

    public Optional<User> login(String username) {
        return userRepository.findByUsername(username);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User getUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
    }
}
