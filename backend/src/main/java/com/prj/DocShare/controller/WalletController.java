package com.prj.DocShare.controller;

import com.prj.DocShare.entity.User;
import com.prj.DocShare.entity.Document;
import com.prj.DocShare.entity.Wallet;
import com.prj.DocShare.service.WalletService;
import com.prj.DocShare.service.UserService;
import com.prj.DocShare.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallets")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;
    private final UserService userService;
    private final DocumentService documentService;

    // check solde by user
    @GetMapping("/balance/{userId}")
    public Double getBalance(@PathVariable Long userId) {
        return 0.0;
    }

    // Acheter l'accès à un document
    @PostMapping("/pay")
    public String buyDocument(@PathVariable User user, @RequestParam Double amount) {
        walletService.payDocAccess(user, amount);
        return "Achat réussi !";
    }

    @PostMapping("/{id}/add")
    public Wallet addFunds(@PathVariable Long id, @RequestParam Double amount) {
        return walletService.addFunds(id, amount);
    }
}
