package org.example.supermarket.pattern.strategy;

/**
 * MAU THIET KE 6.19 - STRATEGY PATTERN (Chien luoc sinh ma dinh danh SPCUTHE)
 * <p>
 * Tach rieng quy tac sinh ma dinh danh (serial/barcode) ra khoi NhapKhoService.
 * Khi muon doi dinh dang ma, chi can tao class cai dat interface nay ma khong sua code NhapKhoService.
 */
public interface SerialGeneratorStrategy {
    String taoMa(String maSanPham, int sttPhieuNhap, int thuTu);
}
