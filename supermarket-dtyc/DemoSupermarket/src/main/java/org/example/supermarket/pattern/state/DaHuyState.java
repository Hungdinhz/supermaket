package org.example.supermarket.pattern.state;

import org.example.supermarket.service.TrangThai;
import org.springframework.stereotype.Component;

/** Trang thai ket thuc DA_HUY: khong cho thao tac gi them */
@Component
public class DaHuyState implements DonState {
    @Override
    public String maTrangThai() {
        return TrangThai.DON_DA_HUY;
    }
}
