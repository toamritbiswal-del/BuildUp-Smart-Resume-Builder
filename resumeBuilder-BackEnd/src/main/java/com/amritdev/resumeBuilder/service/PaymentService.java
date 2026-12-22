package com.amritdev.resumeBuilder.service;

import java.util.List;
import java.util.UUID;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.amritdev.resumeBuilder.document.Payment;
import com.amritdev.resumeBuilder.document.User;
import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.exception.ResourceNotFoundException;
import com.amritdev.resumeBuilder.repository.PaymentRepository;
import com.amritdev.resumeBuilder.repository.UserRepository;
import com.amritdev.resumeBuilder.utl.AppConstants;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AuthService authService;
    private final UserRepository userRepository;
    @Value("${razorpay.key}")
    private String razorpayKey;
    @Value("${razorpay.key.secret}")
    private String razorpaySecret;

    private volatile RazorpayClient razorpayClient;

    private RazorpayClient getRazorpayClient() throws RazorpayException {
        RazorpayClient client = this.razorpayClient;
        if (client == null) {
            synchronized (this) {
                client = this.razorpayClient;
                if (client == null) {
                    client = new RazorpayClient(razorpayKey, razorpaySecret);
                    this.razorpayClient = client;
                }
            }
        }
        return client;
    }

    public Payment createOrder(Object principal, String plan) throws RazorpayException {
        AuthResponse authResponse = authService.getProfile(principal);
        int amount = 99900; // in paise
        String currency = "INR";
        String receipt = "receipt_" + AppConstants.PREMIUM + UUID.randomUUID().toString().substring(0, 8);
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amount);
        orderRequest.put("currency", currency);
        orderRequest.put("receipt", receipt);
        Order order = getRazorpayClient().orders.create(orderRequest);
        Payment newPayment = Payment.builder().userId(authResponse.getId()).amount(amount).currency(currency)
                .receipt(receipt).razorpayOrderId(order.get("id")).status(AppConstants.CREATED).plan(plan)
                .build();
        return paymentRepository.save(newPayment);
    }

    public boolean verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature,
            Object principal) throws RazorpayException {
        AuthResponse authResponse = authService.getProfile(principal);
        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        if (!authResponse.getId().equals(payment.getUserId())) {
            throw new AccessDeniedException("You do not have access to this payment order");
        }
        if ("paid".equalsIgnoreCase(payment.getStatus())) {
            return true;
        }
        try {
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);
            boolean isValid = Utils.verifyPaymentSignature(attributes, razorpaySecret);
            if (isValid) {
                payment.setStatus("paid");
                payment.setRazorpayPaymentId(razorpayPaymentId);
                payment.setRazorpaySignature(razorpaySignature);
                paymentRepository.save(payment);
                upgradeUserSubscription(payment.getUserId(), payment.getPlan());
                return true;
            }
            return false;
        } catch (Exception e) {
            log.error("Error verifying payment", e);
            return false;
        }
    }

    private void upgradeUserSubscription(String userId, String plan) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setSubscriptionPlan(plan);
        userRepository.save(user);
    }

    public Payment getPaymentDetails(String orderId, Object principal) {
        AuthResponse authResponse = authService.getProfile(principal);
        Payment paymentDetails = paymentRepository.findByRazorpayOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        if (!authResponse.getId().equals(paymentDetails.getUserId())) {
            throw new AccessDeniedException("You do not have access to this payment order");
        }
        return paymentDetails;
    }

    public List<Payment> getUserPaymentHistory(Object principal) {
        AuthResponse authResponse = authService.getProfile(principal);
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(authResponse.getId());
    }
}
