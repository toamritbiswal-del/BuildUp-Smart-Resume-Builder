package com.amritdev.resumeBuilder.service;

import java.util.List;
import java.util.UUID;

import org.json.JSONObject;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.amritdev.resumeBuilder.document.Payment;
import com.amritdev.resumeBuilder.document.User;
import com.amritdev.resumeBuilder.dto.AuthResponse;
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

    public Payment createOrder(Object principal, String plan) throws RazorpayException {
        AuthResponse authResponse = authService.getProfile(principal);
        RazorpayClient razorpayClient = new RazorpayClient(razorpayKey, razorpaySecret);
        int amount = 99900; // in paise
        String currency = "INR";
        String receipt = "receipt_" + AppConstants.PREMIUM + UUID.randomUUID().toString().substring(0, 8);
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amount);
        orderRequest.put("currency", currency);
        orderRequest.put("receipt", receipt);
        Order order = razorpayClient.orders.create(orderRequest);
        Payment newPayment = Payment.builder().userId(authResponse.getId()).amount(amount).currency(currency)
                .receipt(receipt).razorpayOrderId(order.get("id")).status(AppConstants.CREATED).plan(plan)
                .build();
        return paymentRepository.save(newPayment);
    }

    public boolean verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature)
            throws RazorpayException {
        try {
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);
            boolean isValid = Utils.verifyPaymentSignature(attributes, razorpaySecret);
            if (isValid) {
                Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId)
                        .orElseThrow(() -> new RuntimeException("Payment not found"));
                payment.setStatus("paid");
                payment.setRazorpayPaymentId(razorpayPaymentId);
                payment.setRazorpaySignature(razorpaySignature);
                paymentRepository.save(payment);
                upgardeUserSubscription(payment.getUserId(), payment.getPlan());
                return true;
            }
            return false;
        } catch (Exception e) {
            log.error("Error verifying payment", e);
            return false;
        }

    }

    private void upgardeUserSubscription(String userId, String plan) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        user.setSubscriptionPlan(plan);
        userRepository.save(user);
    }

    public Payment getPaymentDetails(String orderId) {
        Payment paymentDetails = paymentRepository.findByRazorpayOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        return paymentDetails;
    }

    public List<Payment> getUserPaymentHistory(Object principal) {
        AuthResponse authResponse = authService.getProfile(principal);
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(authResponse.getId());
    }
}
