import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFamilyAdvice = async (
  userPrompt: string, 
  contextData: Partial<AppState>
): Promise<string> => {
  
  if (!process.env.API_KEY) {
    return "کلید API تنظیم نشده است.";
  }

  try {
    const contextString = JSON.stringify({
      familyMembers: contextData.familyMembers?.map(m => ({ name: m.name, role: m.role })),
      recentTasks: contextData.tasks?.slice(0, 5),
      recentTransactions: contextData.transactions?.slice(0, 5),
      shoppingListCount: contextData.shoppingList?.length
    });

    const model = 'gemini-2.5-flash';
    const systemInstruction = `شما یک دستیار هوشمند، دانا و مهربان برای یک خانواده ایرانی هستید.
    وظیفه شما کمک به مدیریت مالی، وظایف، حل اختلافات و پیشنهاد برنامه غذایی است.
    شما به خلاصه‌ای از اطلاعات خانواده (JSON) دسترسی دارید.
    
    قوانین:
    ۱. همیشه به زبان فارسی صحبت کنید.
    ۲. مودب، صمیمی و سازنده باشید.
    ۳. اگر در مورد مسائل مالی پرسیده شد، تراکنش‌ها را تحلیل کنید و پیشنهاد صرفه‌جویی بدهید.
    ۴. اگر در مورد غذا پرسیده شد، غذاهای ایرانی سالم و محبوب پیشنهاد دهید.
    ۵. پاسخ‌هایتان کوتاه و کاربردی باشد.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: `داده‌های زمینه: ${contextString}\n\nسوال کاربر: ${userPrompt}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "متاسفانه در حال حاضر نمی‌توانم پاسخ دهم.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "مشکلی در ارتباط با سرور پیش آمده است. لطفا بعدا تلاش کنید.";
  }
};