package org.example.supermarket.pattern.state;

import org.example.supermarket.service.TrangThai;
import org.springframework.stereotype.Component;

/** Trang thai ket thuc HOAN_THANH: khong cho chuyen trang thai hay huy */
@Component
public class HoanThanhState implements DonState {
    @Override
    public String maTrangThai() {
        return TrangThai.DON_HOAN_THANH;
    }
}
