# Walkthrough

[Back to the case study](README.md)

https://github.com/user-attachments/assets/6cbdc009-6b2d-452c-9d75-d1248bed1cae

Silent demo · 77 seconds. If playback fails, refresh the page or [download the video](https://github.com/vulandaev/baikal-online-school-case-study/raw/main/media/walkthrough-720p.mp4) (MP4, 3 MB).

<details open>
<summary>Text version</summary>

| Time | On screen |
|---|---|
| 0:00 | A Russian sentence asks where the comma goes. The cursor picks a gap, a small seal swims into it, and the answer is confirmed with an explanation. |
| 0:07 | The English home page shows Lake Baikal. The **Winter** button freezes the lake, and the language button switches the page to Russian. |
| 0:16 | On the price page, choosing Grade 6 and a group shows 800 ₽ for a 50-minute lesson. |
| 0:26 | On a phone-sized screen, a parent enters an incomplete number. The page scrolls to the field and explains the problem. The other fields are still filled in. After the correction, one request is accepted. |
| 0:40 | The same request appears in the staff workspace, followed by a week of scheduled lessons. |
| 0:52 | An illustrated example shows two identical payment notifications. The first changes the balance from 2 lessons to 6. The second changes nothing. |
| 1:04 | The lesson explanation returns, then the address: baikalstudy.ru. |

</details>

## How it was made

The public pages come from a local build of the released version. The form and staff workspace ran against a temporary PostgreSQL database with invented names, a fictional phone number and no outside network access. These scenes are marked **Demo data**. The payment scene is a drawing, marked **Illustrative example**.

The page's clock was advanced one frame at a time so that motion looks smooth. This means the video shows the interface but isn't a measure of its speed. The teacher's name and photo are hidden in the recordings.
