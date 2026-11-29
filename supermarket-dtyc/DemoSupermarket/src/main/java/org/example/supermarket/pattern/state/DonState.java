package org.example.supermarket.pattern.state;

import org.example.supermarket.model.Models.Don;
import org.example.supermarket.service.BusinessException;

/**
 * MAU THIET KE 6.18 - STATE PATTERN (Interface Trang thai Don hang)
 * <p>
 * Moi trang thai cua don hang (CHO_XAC_NHAN, DA_XAC_NHAN, DANG_GIAO, HOAN_THANH, DA_HUY)
 * la 1 class rieng cai dat interface nay va tu quyet dinh hanh dong nao duoc phep thuc hien.
 */
public interface DonState {

    /** Ma trang thai luu trong bang DON.trang_thai */
    String maTrangThai();

    default void xacNhan(Don don, String emailNhanVien) {
        throw khongHopLe(don, "xác nhận đơn");
    }

    default void giaoHang(Don don, String donViVanChuyen, String maVanDon) {
        throw khongHopLe(don, "bàn giao vận chuyển");
    }

    default void hoanThanh(Don don) {
        throw khongHopLe(don, "hoàn thành đơn");
    }

    default void huy(Don don) {
        throw khongHopLe(don, "hủy đơn");
    }

    private BusinessException khongHopLe(Don don, String hanhDong) {
        return new BusinessException("Không thể " + hanhDong + ": đơn #" + don.stt()
                + " đang ở trạng thái " + don.trangThai() + ".");
    }
}
