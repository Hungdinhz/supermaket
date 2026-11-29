package org.example.supermarket.pattern.strategy;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/** Chien luoc mac dinh: SN-{MaSP}-P{SttPNK}-{0001} (VD: SN-SP001-P8-0001) */
@Component
@Primary
public class StandardSerialStrategy implements SerialGeneratorStrategy {
    @Override
    public String taoMa(String maSanPham, int sttPhieuNhap, int thuTu) {
        return "SN-%s-P%d-%04d".formatted(maSanPham, sttPhieuNhap, thuTu);
    }
}
