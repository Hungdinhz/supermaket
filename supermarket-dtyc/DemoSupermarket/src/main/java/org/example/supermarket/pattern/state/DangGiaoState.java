package org.example.supermarket.pattern.state;

import org.example.supermarket.model.Models.Don;
import org.example.supermarket.repository.DonRepository;
import org.example.supermarket.service.TrangThai;
import org.springframework.stereotype.Component;

/** Trang thai DANG_GIAO: chi cho phep [Hoan thanh] */
@Component
public class DangGiaoState implements DonState {
    private final DonRepository donRepo;

    public DangGiaoState(DonRepository donRepo) {
        this.donRepo = donRepo;
    }

    @Override
    public String maTrangThai() {
        return TrangThai.DON_DANG_GIAO;
    }

    @Override
    public void hoanThanh(Don don) {
        donRepo.updateTrangThai(don.stt(), TrangThai.DON_HOAN_THANH);
        donRepo.updateThanhToan(don.stt(), TrangThai.TT_DA_THANH_TOAN);
    }
}
