# Dự án: claude-powerbi-report-builder (bản PUBLIC của skill thiết kế Power BI)

**Bộ não cục bộ** để quản lý repo GitHub công khai `claude-powerbi-report-builder`. File này **KHÔNG lên public**
(đã cho vào `.gitignore`). Repo này chỉ chứa **bản đã sạch** của skill dựng báo cáo Power BI; bản NỘI BỘ đầy đủ ở
`~/.claude/skills/dtr-bi-standard`.

## Repo này là gì
- Public, hẹp về chủ đề **DỰNG/THIẾT KẾ báo cáo Power BI bằng Claude** (khác `claude-powerbi-reader` = ĐỌC dữ liệu).
- Chứa skill `skills/bi-report-standard` + README + CHANGELOG + VERSION + LICENSE.
- Tổ chức theo **"mỗi dạng build = 1 file `references/*.md`"** ⇒ thêm build mới rất nhẹ.

## Bản NỘI BỘ ↔ Bản PUBLIC (giữ đồng bộ)
| Nội bộ (`~/.claude/skills/dtr-bi-standard`) | Public (`skills/bi-report-standard`) |
|---|---|
| Tiếng Việt, tên thật (DTR, Trạm, `Dim_NangSuatMayTram`, `Total_SL_Ra`, `S115_…`) | English, placeholder (`Fact_Production`, `Dim_Machine`, `Total_Output`) |
| `references/port-group-layout.md` | `references/port-approved-layout.md` |
| `references/rebuild-from-original.md` (thật) | `references/rebuild-from-original.md` (placeholder) |
| `assets/theme-dtr.json` (màu thật) | `assets/theme-example.json` (mẫu) |

## Quy trình khi có kinh nghiệm / dạng build MỚI
1. **Cập nhật bản NỘI BỘ trước** (`dtr-bi-standard`) — đầy đủ chi tiết thật để làm việc hằng ngày.
2. **Chắt ra bản PUBLIC**: viết file `references/<build-moi>.md` bằng **English + placeholder**; thêm script vào `assets/` nếu có.
3. **Thêm 1 dòng** vào bảng "Build types" trong `README.md` + **1 mục** trong `CHANGELOG.md`.
4. **Kiểm rò rỉ** (bắt buộc) trước commit:
   ```bash
   cd "C:/Users/HanNH/.claude/projects/claude-powerbi-report-builder"
   grep -riE "DTR|DuyTan|Trạm|Sản lượng|NangSuatMay|Total_SL_Ra|SLSX|S115|ĐỒNG LÂM|KHÁNH NGA|nguyenhan|HanNH" skills/ README.md
   # phải KHÔNG có kết quả
   ```
5. **Bump version**: sửa `VERSION` (build mới = minor, vd 1.0.0 → 1.1.0) khớp CHANGELOG.
6. **Commit + tag + push + Release**:
   ```bash
   git add -A && git commit -m "feat: build type <name> (v1.1.0)"
   git tag v1.1.0 && git push && git push --tags
   gh release create v1.1.0 --title "v1.1.0" --notes-file <(sed -n '/## \[1.1.0\]/,/## \[/p' CHANGELOG.md)
   ```

## Tạo repo GitHub lần đầu (chưa làm — việc của Hân)
```bash
cd "C:/Users/HanNH/.claude/projects/claude-powerbi-report-builder"
gh repo create claude-powerbi-report-builder --public --source=. --remote=origin --push --description "Design & rebuild Power BI reports (PBIP/PBIR) with Claude Code."
gh repo edit --add-topic power-bi --add-topic pbip --add-topic dax --add-topic claude-code
```
Rồi (tuỳ chọn) bật **GitHub Projects** roadmap: repo → tab *Projects* → *New project* → Board, cột *Backlog / Đang làm / Xong*, mỗi dạng build là 1 card.

## Trạng thái phiên gần nhất (2026-07-08)
- ✅ Dựng khung repo: skill (3 dạng build) + README + CHANGELOG + VERSION(1.0.0) + LICENSE + .gitignore. **Chưa git init / chưa push.**
- ⏳ Việc kế tiếp: Hân tạo repo GitHub (`gh repo create` ở trên) → push → bật Projects roadmap.
- ℹ️ `bi-report-standard` hiện có ở CẢ repo này LẪN monorepo `projects/Github`. Nên coi **repo này là canonical**; cân nhắc gỡ khỏi monorepo sau. Xem [[reference_public_skill_repos]].
