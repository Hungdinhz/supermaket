package org.example.supermarket.pattern.strategy;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/** Chien luoc thay the kem ngay nhap: SN-{MaSP}-{yyyyMMdd}-P{SttPNK}-{0001} */
@Component("timestampSerialStrategy")
public class TimestampSerialStrategy implements SerialGeneratorStrategy {
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    @Override
    public String taoMa(String maSanPham, int sttPhieuNhap, int thuTu) {
        return "SN-%s-%s-P%d-%04d".formatted(maSanPham, LocalDate.now().format(FMT), sttPhieuNhap, thuTu);
    }
}
