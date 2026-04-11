package com.amritdev.resumeBuilder.controller;

import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.amritdev.resumeBuilder.service.PaymentService;
import com.amritdev.resumeBuilder.utl.AppConstants;
import com.razorpay.RazorpayException;
import com.amritdev.resumeBuilder.document.Payment;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> request, Authentication authentication)
            throws RazorpayException {

        if (!request.get("plan").toString().equalsIgnoreCase(AppConstants.PREMIUM)) {
            return ResponseEntity.badRequest().body("Invalid plan");
        }
        Payment payment = paymentService.createOrder(authentication.getPrincipal(), request.get("plan").toString());
        Map<String, Object> response = Map.of("orderId", payment.getRazorpayOrderId(), "amount", payment.getAmount(),
                "currency", payment.getCurrency(), "receipt", payment.getReceipt());
        return ResponseEntity.ok(response);

    }

    @PostMapping("/verify-payment")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> request) throws RazorpayException {
        String razorpayOrderId = request.get("razorpay_order_id").toString();
        String razorpayPaymentId = request.get("razorpay_payment_id").toString();
        String razorpaySignature = request.get("razorpay_signature").toString();
        if (Objects.isNull(razorpayOrderId) || Objects.isNull(razorpayPaymentId) || Objects.isNull(razorpaySignature)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request"));
        }
        boolean isValid = paymentService.verifyPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        if (isValid) {
            return ResponseEntity.ok(Map.of("message", "Payment verified successfully"));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Payment verification failed"));
    }

    @GetMapping("/payment-history")
    public ResponseEntity<?> getPaymentHistory(Authentication authentication) {
        List<Payment> paymentHistory = paymentService.getUserPaymentHistory(authentication.getPrincipal());
        return ResponseEntity.ok(paymentHistory);
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<?> getOrderDetails(@PathVariable String orderId) {
        Payment paymentDetails = paymentService.getPaymentDetails(orderId);
        return ResponseEntity.ok(paymentDetails);
    }

}
