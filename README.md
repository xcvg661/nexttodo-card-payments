记下每张信用卡的账单日和还款日。每张卡是一条，进度条表示这一期过了多少；还完点一下就显示“已还完款”，排到最后，并不再提醒。没还的可以手动排序，也可以按剩余还款天数正序或倒序；还完后仍排在最后。手动排序用上移、下移，下个月恢复时回到原来的位置。出账、还款前几天和还款当天提醒，提前几天可以在设置里选。

在插件页添加信用卡，填写名称、账单日、还款日和可选的提醒时间。每张卡每月各提醒一次，还款日后自动看下个月。

![信用卡列表](screenshot.jpg)

网页版不能发送通知，提醒只在手机和电脑的 App 里发出。改提醒时间后，已经排好的通知会换成新的时间。

[English](README.en.md)

## 开发

用 [NextTodo 插件模板](https://github.com/JunieXD/nexttodo-plugin-template) 写，须 Node.js 22.12 或更新的版本。`npm install` 后 `npm run build` 打出 `dist/plugin.zip`，在“设置 → 插件 → 添加插件 → 从文件安装”里安装。开发文档见[开发插件](https://juniexd.github.io/NextTodo/guide/plugins)。
