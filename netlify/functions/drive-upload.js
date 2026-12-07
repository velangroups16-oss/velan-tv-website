

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method not allowed" };
  }

  try {
    const token = process.env.VELAN_UPLOAD_TOKEN;
    const scriptUrl = process.env.VELAN_DRIVE_SCRIPT_URL;

    if (!token || !scriptUrl) {
      throw new Error("Server configuration missing");
    }

    const data = JSON.parse(event.body || "{}");

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        ...data,
        token
      })
    });

    const result = await response.json();

    return {
      statusCode: result.success ? 200 : 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};
