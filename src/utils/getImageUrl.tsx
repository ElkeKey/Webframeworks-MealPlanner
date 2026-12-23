import supabase from "@/lib/supabase";

export const getImageUrl = async (image_url: string): Promise<string | undefined> => {

    if (!supabase){
        return undefined;
    }

    const { data, error } = await supabase
        .storage
        .from("recipe-images")
        .createSignedUrl(image_url, 3600);

    if (error) {
        console.error("Error loading recipe image:", error);
        return undefined;
    }

    return data.signedUrl;
};