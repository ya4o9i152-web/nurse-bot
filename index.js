export default {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") return new Response("OK");

    const data = await request.json();
    const event = data.events[0];
    if (!event || event.type !== "message") return new Response("OK");

    const userMessage = event.message.text;
    const replyToken = event.replyToken;

    // 重要：バックグラウンドでDifyへの問い合わせを実行する（ctx.waitUntilを使用）
    ctx.waitUntil((async () => {
      try {
        const difyUrl = `${env.DIFY_API_URL}/chat-messages`.replace(/\/+$/, '');
        
        const response = await fetch(difyUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.DIFY_API_KEY.trim()}`
          },
          body: JSON.stringify({
            inputs: {},
            query: userMessage,
            response_mode: "blocking",
            user: "line-" + event.source.userId
          })
        });

        const resData = await response.json();
        const botResponse = resData.answer || "回答を取得できませんでした。";

        // LINEへ返信（ここで初めてLINEにメッセージを飛ばす）
        await fetch("https://api.line.me/v2/bot/message/reply", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN.trim()}`
          },
          body: JSON.stringify({
            replyToken: replyToken,
            messages: [{ type: "text", text: botResponse }]
          })
        });

      } catch (err) {
        console.error("Background Error:", err);
      }
    })());

    // LINEのサーバーには「受け付けました」とすぐさま返答する（これが大事！）
    return new Response("OK", { status: 200 });
  }
};
