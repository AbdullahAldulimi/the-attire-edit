
const SUPABASE_URL =
    "https://zrcpioweapkrppuofhjn.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_ES0a2l8Z9xws5pKa8oxtdA_Cx7M2Nzl";

const bookingDB = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

async function getDressAvailability(dressId) {
    const { data, error } = await bookingDB.rpc(
        "get_availability",
        {
            selected_dress: dressId
        }
    );

    if (error) {
        console.error("Availability error:", error);
        throw error;
    }

    return data;
}

async function testConnection() {
    const { data, error } = await bookingDB
        .from("dresses")
        .select("*");

    if (error) {
        console.error("Database connection failed:", error);
        return;
    }

    console.log("THE ATTIRE EDIT — DATABASE CONNECTED");
    console.log("Dresses loaded:", data.length);
}

testConnection();

