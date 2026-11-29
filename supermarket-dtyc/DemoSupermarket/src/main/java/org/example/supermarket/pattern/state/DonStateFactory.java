package org.example.supermarket.pattern.state;

import org.example.supermarket.service.BusinessException;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Factory cung cap doi tuong DonState tuong ung voi chuoi trang_thai trong bang DON.
 * Spring tu dong gom tat ca cac class cai dat DonState vao Map.
 */
@Component
public class DonStateFactory {
    private final Map<String, DonState> states;

    public DonStateFactory(List<DonState> stateList) {
        this.states = stateList.stream()
                .collect(Collectors.toMap(DonState::maTrangThai, Function.identity()));
    }

    public DonState from(String trangThai) {
        DonState state = states.get(trangThai);
        if (state == null) {
            throw new BusinessException("Trạng thái đơn hàng không hợp lệ: " + trangThai);
        }
        return state;
    }
}
