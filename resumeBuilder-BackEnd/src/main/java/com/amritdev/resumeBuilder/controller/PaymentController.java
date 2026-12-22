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
        Object planObj = request.get("plan");
        if (Objects.isNull(planObj) || !planObj.toString().equalsIgnoreCase(AppConstants.PREMIUM)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid plan"));
        }
        Payment payment = paymentService.createOrder(authentication.getPrincipal(), AppConstants.PREMIUM);
        Map<String, Object> response = Map.of("orderId", payment.getRazorpayOrderId(), "amount", payment.getAmount(),
                "currency", payment.getCurrency(), "receipt", payment.getReceipt());
        return ResponseEntity.ok(response);

    }

    @PostMapping("/verify-payment")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, Object> request, Authentication authentication)
            throws RazorpayException {
        Object orderIdObj = request.get("razorpay_order_id");
        Object paymentIdObj = request.get("razorpay_payment_id");
        Object signatureObj = request.get("razorpay_signature");
        if (Objects.isNull(orderIdObj) || Objects.isNull(paymentIdObj) || Objects.isNull(signatureObj)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request"));
        }
        String razorpayOrderId = orderIdObj.toString();
        String razorpayPaymentId = paymentIdObj.toString();
        String razorpaySignature = signatureObj.toString();
        if (razorpayOrderId.isBlank() || razorpayPaymentId.isBlank() || razorpaySignature.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request"));
        }
        boolean isValid = paymentService.verifyPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature,
                authentication.getPrincipal());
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
    public ResponseEntity<?> getOrderDetails(@PathVariable String orderId, Authentication authentication) {
        Payment paymentDetails = paymentService.getPaymentDetails(orderId, authentication.getPrincipal());
        return ResponseEntity.ok(paymentDetails);
    }

}
