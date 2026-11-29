package org.example.supermarket.pattern.state;

import org.example.supermarket.model.Models.CtDon;
import org.example.supermarket.model.Models.Don;
import org.example.supermarket.model.Models.TaiKhoan;
import org.example.supermarket.repository.DonRepository;
import org.example.supermarket.repository.SanPhamRepository;
import org.example.supermarket.repository.SpCuTheRepository;
import org.example.supermarket.repository.TaiKhoanRepository;
import org.example.supermarket.service.BusinessException;
import org.example.supermarket.service.TrangThai;
import org.springframework.stereotype.Component;

import java.util.List;

/** Trang thai CHO_XAC_NHAN: chi cho phep [Xac nhan] hoac [Huy] */
@Component
public class ChoXacNhanState implements DonState {
    private final DonRepository donRepo;
    private final SanPhamRepository sanPhamRepo;
    private final SpCuTheRepository spCuTheRepo;
    private final TaiKhoanRepository taiKhoanRepo;

    public ChoXacNhanState(DonRepository donRepo, SanPhamRepository sanPhamRepo,
                           SpCuTheRepository spCuTheRepo, TaiKhoanRepository taiKhoanRepo) {
        this.donRepo = donRepo;
        this.sanPhamRepo = sanPhamRepo;
        this.spCuTheRepo = spCuTheRepo;
        this.taiKhoanRepo = taiKhoanRepo;
    }

    @Override
    public String maTrangThai() {
        return TrangThai.DON_CHO_XAC_NHAN;
    }

    @Override
    public void xacNhan(Don don, String emailNhanVien) {
        if (emailNhanVien == null || emailNhanVien.isBlank())
            throw new BusinessException("Vui lòng chọn nhân viên xử lý đơn.");
        TaiKhoan nv = taiKhoanRepo.findByEmail(emailNhanVien)
                .orElseThrow(() -> new BusinessException("Nhân viên không tồn tại."));
        if (!List.of(TrangThai.NHAN_VIEN, TrangThai.ADMIN).contains(nv.loaiTaiKhoan()))
            throw new BusinessException("Người xử lý phải là nhân viên.");

        for (CtDon ct : donRepo.findChiTiet(don.stt())) {
            if (!sanPhamRepo.truTonKho(ct.maSanPham(), ct.soLuong()))
                throw new BusinessException("Tồn kho của \"" + ct.tenSanPham() + "\" không đủ (cần " + ct.soLuong() + ").");
            List<Integer> serials = spCuTheRepo.layFifoTrongKho(ct.maSanPham(), ct.soLuong());
            if (serials.size() < ct.soLuong()) {
                spCuTheRepo.boSungSerialTuPhieuNhapCu(ct.maSanPham(), ct.soLuong() - serials.size());
                serials = spCuTheRepo.layFifoTrongKho(ct.maSanPham(), ct.soLuong());
            }
            if (serials.size() < ct.soLuong())
                throw new BusinessException("Không đủ sản phẩm có mã định danh cho \"" + ct.tenSanPham()
                        + "\". Hãy lập phiếu nhập kho thêm.");
            for (Integer s : serials) spCuTheRepo.ganVaoDon(s, don.stt());
        }
        donRepo.xacNhan(don.stt(), TrangThai.DON_DA_XAC_NHAN, emailNhanVien);
    }

    @Override
    public void huy(Don don) {
        // Chua xac nhan -> chua tru kho, chi doi trang thai sang DA_HUY
        donRepo.updateTrangThai(don.stt(), TrangThai.DON_DA_HUY);
    }
}
