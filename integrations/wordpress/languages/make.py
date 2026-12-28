"""譯文：改了 editor.js 的句子，便在這裡補回，再執行一次。"""
import json, re
from pathlib import Path

HERE = Path(__file__).resolve().parent
T = {
    'This is not a GoodPart film folder. Choose the folder that holds film.json.': ('這不是 GoodPart 的影片資料夾。請選擇內有 film.json 的資料夾。', '这不是 GoodPart 的视频文件夹。请选择含有 film.json 的文件夹。', 'GoodPart の動画フォルダーではありません。film.json が入ったフォルダーを選んでください。'),
    'The folder is not complete. This file is missing: %s': ('資料夾不完整，欠了這個檔案：%s', '文件夹不完整，缺少这个文件：%s', 'フォルダーに足りないファイルがあります：%s'),
    'This file is damaged or is not part of a film: %s': ('這個檔案已損壞，或不屬於影片：%s', '这个文件已损坏，或不属于视频：%s', 'このファイルは壊れているか、動画のものではありません：%s'),
    'The site could not save the film. Check that wp-content/uploads can be written to and has space left.': ('網站未能儲存影片。請檢查 wp-content/uploads 是否可以寫入，以及有沒有足夠空間。', '网站未能保存视频。请检查 wp-content/uploads 是否可以写入，以及有没有足够空间。', '動画を保存できませんでした。wp-content/uploads に書き込めるか、空き容量があるかを確認してください。'),
    'A film with this name is already on the site, and only an editor can replace it. Rename the folder and try again.': ('網站上已有同名的影片，只有編輯可以取代它。請把資料夾改名再試。', '网站上已有同名的视频，只有编辑可以替换它。请给文件夹改名再试。', '同じ名前の動画がすでにあり、置き換えられるのは編集者だけです。フォルダー名を変えてもう一度お試しください。'),
    'The upload stopped. Check your connection and try again.': ('上載中斷了。請檢查網絡，然後再試。', '上传中断了。请检查网络，然后再试。', 'アップロードが止まりました。接続を確認して、もう一度お試しください。'),
    'A film with this name is already on the site. Replace it? Every post that shows it will change.': ('網站上已有同名的影片。要取代它嗎？所有用到它的文章都會改變。', '网站上已有同名的视频。要替换它吗？所有用到它的文章都会改变。', '同じ名前の動画がすでにあります。置き換えますか？ 使っている投稿すべてに反映されます。'),
    'Delete this film from the site? Posts that show it will show nothing in its place.': ('要由網站刪除這條影片嗎？用到它的文章，那個位置會變成空白。', '要从网站删除这条视频吗？用到它的文章，那个位置会变成空白。', 'この動画をサイトから削除しますか？ 使っている投稿では何も表示されなくなります。'),
    'Change film': ('更換影片', '更换视频', '動画を変更'),
    'Scenes': ('格數', '格数', '場面の数'),
    'Look': ('風格', '风格', '見た目'),
    'Matches your site': ('跟隨網站', '跟随网站', 'サイトに合わせる'),
    'Gallery': ('畫廊', '画廊', 'ギャラリー'),
    'Cinema': ('戲院', '影院', 'シネマ'),
    'Soft': ('柔和', '柔和', 'ソフト'),
    'Open the preview to try it.': ('打開預覽便可試用。', '打开预览即可试用。', 'プレビューで試せます。'),
    'Delete from this site': ('由網站刪除', '从网站删除', 'サイトから削除'),
    'This film is no longer on the site. Choose another one.': ('這條影片已不在網站上。請另選一條。', '这条视频已不在网站上。请另选一条。', 'この動画はもうサイトにありません。別のものを選んでください。'),
    'Choose the folder your AI made for the film. The upload goes straight to your own site.': ('選擇 AI 為影片製作的資料夾。影片會直接上載到你自己的網站。', '选择 AI 为视频制作的文件夹。视频会直接上传到你自己的网站。', 'AI が作った動画のフォルダーを選んでください。自分のサイトに直接アップロードされます。'),
    'Uploading: %d%%. Keep this page open.': ('正在上載：%d%%。請勿關閉這一頁。', '正在上传：%d%%。请不要关闭这一页。', 'アップロード中：%d%%。このページを閉じないでください。'),
    'Choose folder': ('選擇資料夾', '选择文件夹', 'フォルダーを選ぶ'),
    'Or a film on this site': ('或選擇網站上已有的影片', '或选择网站上已有的视频', 'またはサイトにある動画'),
}
used = set(re.findall(r"__\( '((?:[^'\\]|\\.)*)', 'goodpart' \)", (HERE.parent / 'editor.js').read_text('utf-8')))
if used != set(T): raise SystemExit(f'✗ 譯文不齊：{used ^ set(T)}')
for i, langs in enumerate((('zh_TW', 'zh_HK'), ('zh_CN',), ('ja',))):
    for lang in langs: (HERE / f'goodpart-{lang}-goodpart-editor.json').write_text(json.dumps({'locale_data': {'messages': {'': {'domain': 'messages', 'lang': lang}, **{k: [v[i]] for k, v in T.items()}}}}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
print(f'✓ {len(T)} 句，4 個地區')
