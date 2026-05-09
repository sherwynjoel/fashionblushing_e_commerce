package com.shop.ecommerce.controller;

import com.shop.ecommerce.entity.Inquiry;
import com.shop.ecommerce.service.InquiryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {
    private final InquiryService inquiryService;

    public InquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    // Public endpoint for contact form submissions
    @PostMapping
    public ResponseEntity<Inquiry> createInquiry(@RequestBody Inquiry inquiry) {
        return ResponseEntity.ok(inquiryService.createInquiry(inquiry));
    }

    // Admin endpoints
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<Inquiry>> getAllInquiries() {
        return ResponseEntity.ok(inquiryService.getAllInquiries());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public ResponseEntity<Inquiry> getInquiry(@PathVariable Long id) {
        return inquiryService.getInquiryById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Inquiry> updateInquiryStatus(@PathVariable Long id, @RequestBody InquiryStatusRequest request) {
        try {
            System.out.println("InquiryController: Received request to update inquiry " + id + " status to " + request.getStatus());
            System.out.println("InquiryController: Current authentication: " + org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication());
            Inquiry updatedInquiry = inquiryService.updateInquiryStatus(id, request.getStatus());
            System.out.println("InquiryController: Inquiry status updated successfully");
            return ResponseEntity.ok(updatedInquiry);
        } catch (Exception e) {
            System.err.println("InquiryController: Failed to update inquiry status: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }


    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInquiry(@PathVariable Long id) {
        inquiryService.deleteInquiry(id);
        return ResponseEntity.noContent().build();
    }

    // DTOs for request bodies
    public static class InquiryStatusRequest {
        private Inquiry.InquiryStatus status;

        public Inquiry.InquiryStatus getStatus() { return status; }
        public void setStatus(Inquiry.InquiryStatus status) { this.status = status; }
    }

}
