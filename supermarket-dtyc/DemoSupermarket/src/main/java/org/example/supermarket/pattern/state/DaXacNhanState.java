package org.example.supermarket.pattern.state;

import org.example.supermarket.model.Models.CtDon;
import org.example.supermarket.model.Models.Don;
import org.example.supermarket.repository.DonRepository;
import org.example.supermarket.repository.SanPhamRepository;
import org.example.supermarket.repository.SpCuTheRepository;
import org.example.supermarket.service.BusinessException;
import org.example.supermarket.service.TrangThai;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Component;

/** Trang thai DA_XAC_NHAN: chi cho phep [Giao hang] hoac [Huy va hoan kho] */
@Component
public class DaXacNhanState implements DonState {
    private final DonRepository donRepo;
    private final SanPhamRepository sanPhamRepo;
    private final SpCuTheRepository spCuTheRepo;

    public DaXacNhanState(DonRepository donRepo, SanPhamRepository sanPhamRepo, SpCuTheRepository spCuTheRepo) {
        this.donRepo = donRepo;
        this.sanPhamRepo = sanPhamRepo;
        this.spCuTheRepo = spCuTheRepo;
    }

    @Override
    public String maTrangThai() {
        return TrangThai.DON_DA_XAC_NHAN;
    }

    @Override
    public void giaoHang(Don don, String donViVanChuyen, String maVanDon) {
        if (donViVanChuyen == null || donViVanChuyen.isBlank())
            throw new BusinessException("Đơn vị vận chuyển không được để trống.");
        if (maVanDon == null || maVanDon.isBlank())
            throw new BusinessException("Mã vận đơn không được để trống.");
        String dv = donViVanChuyen.trim();
        String ma = maVanDon.trim().toUpperCase();
        if (dv.length() > 100) throw new BusinessException("Đơn vị vận chuyển tối đa 100 ký tự.");
        if (ma.length() > 50) throw new BusinessException("Mã vận đơn tối đa 50 ký tự.");
        try {
            donRepo.giaoHang(don.stt(), TrangThai.DON_DANG_GIAO, dv, ma);
        } catch (DuplicateKeyException e) {
            throw new BusinessException("Mã vận đơn \"" + ma + "\" đã được dùng cho đơn khác (mã vận đơn là duy nhất).");
        }
    }

    @Override
    public void huy(Don don) {
        // Da tru kho luc xac nhan -> tra serial ve TRONG_KHO va cong lai ton kho
        spCuTheRepo.traVeKho(don.stt());
        for (CtDon ct : donRepo.findChiTiet(don.stt())) {
            sanPhamRepo.congTonKho(ct.maSanPham(), ct.soLuong());
        }
        donRepo.updateTrangThai(don.stt(), TrangThai.DON_DA_HUY);
    }
}
