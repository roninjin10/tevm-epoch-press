// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// One synthetic row per applicant. Only the local VM holds this state.
contract Roll {
    uint256 public total;
    uint256 public minimum;
    event Decision(uint256 row, uint256 score, bool admitted);

    function evaluate(uint16[] calldata scores, uint16 cutoff) external {
        require(cutoff > 0 && cutoff <= 1000, "Rule outside range");
        require(scores.length <= 512, "Too many rows");
        require(minimum == 0, "Already evaluated");
        minimum = cutoff;
        uint256 accepted;
        for (uint256 i; i < scores.length; ++i) {
            bool admitted = scores[i] >= cutoff;
            if (admitted) ++accepted;
            emit Decision(i, scores[i], admitted);
        }
        total = accepted;
    }
}
