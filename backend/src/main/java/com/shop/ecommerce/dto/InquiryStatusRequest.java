package com.shop.ecommerce.dto;

import com.shop.ecommerce.entity.Inquiry;

public class InquiryStatusRequest {
    private Inquiry.InquiryStatus status;

    public InquiryStatusRequest() {
    }

    public InquiryStatusRequest(Inquiry.InquiryStatus status) {
        this.status = status;
    }

    public Inquiry.InquiryStatus getStatus() {
        return this.status;
    }

    public void setStatus(Inquiry.InquiryStatus status) {
        this.status = status;
    }
}

