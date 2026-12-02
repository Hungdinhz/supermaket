package org.example.supermarket.pattern.strategy;

/**
 * Tach rieng quy tac sinh ma dinh danh (serial/barcode) ra khoi NhapKhoService.
 * Khi muon doi dinh dang ma, chi can tao class cai dat interface nay ma khong sua code NhapKhoService.
 */
public interface SerialGeneratorStrategy {
    String taoMa(String maSanPham, int sttPhieuNhap, int thuTu);
}
