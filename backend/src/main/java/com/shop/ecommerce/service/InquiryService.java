package com.shop.ecommerce.service;

import com.shop.ecommerce.entity.Inquiry;
import com.shop.ecommerce.repository.InquiryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InquiryService {
    private final InquiryRepository inquiryRepository;

    public InquiryService(InquiryRepository inquiryRepository) {
        this.inquiryRepository = inquiryRepository;
    }

    public Inquiry createInquiry(Inquiry inquiry) {
        return inquiryRepository.save(inquiry);
    }

    public List<Inquiry> getAllInquiries() {
        return inquiryRepository.findAllByOrderByCreatedAtDesc();
    }

    public Optional<Inquiry> getInquiryById(Long id) {
        return inquiryRepository.findById(id);
    }

    public Inquiry updateInquiryStatus(Long id, Inquiry.InquiryStatus status) {
        System.out.println("InquiryService: Updating inquiry " + id + " status to " + status);
        Inquiry inquiry = inquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inquiry not found with id: " + id));
        inquiry.setStatus(status);
        Inquiry savedInquiry = inquiryRepository.save(inquiry);
        System.out.println("InquiryService: Inquiry status updated successfully");
        return savedInquiry;
    }


    public void deleteInquiry(Long id) {
        if (!inquiryRepository.existsById(id)) {
            throw new RuntimeException("Inquiry not found with id: " + id);
        }
        inquiryRepository.deleteById(id);
    }
}
