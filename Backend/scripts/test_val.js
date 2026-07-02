const baseURL = 'http://localhost:4000/api/v1';

const testValidation = async () => {
    try {
        console.log("--- Test 1: Register initial user ---");
        const res1 = await fetch(`${baseURL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: "primaryuser" + Date.now(),
                email: "duplicate@example.com",
                password: "password123",
                role: "pharmacy",
                pharmacyName: "Primary Pharmacy",
                drugLicenseNumber: "DL-" + Date.now(),
                ownerName: "Owner",
                address: "123 Main St"
            })
        });
        const data1 = await res1.json();
        console.log("Status:", res1.status, "Message:", data1.message);

        console.log("\n--- Test 2: Try duplicate email with different role ---");
        const res2 = await fetch(`${baseURL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: "secondaryuser",
                email: "duplicate@example.com",
                password: "password123",
                role: "distributor",
                companyName: "Second Dist",
                licenseNumber: "L-222",
                NTN: "12345",
                contactNumber: "123456789",
                address: "456 Side St"
            })
        });
        const data2 = await res2.json();
        if (res2.status === 400 && data2.message.includes("Email already registered")) {
            console.log("PASSED: Expected error:", data2.message);
        } else {
            console.log("FAIL: Status:", res2.status, "Message:", data2.message);
        }

        console.log("\n--- Test 3: Try duplicate license number ---");
        // We use the license from previous successful registration or a fixed one
        // Let's create a known license first
        const license = "LIC-" + Date.now();
        await fetch(`${baseURL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: "dist1",
                email: "dist1@example.com",
                password: "password123",
                role: "distributor",
                companyName: "D1",
                licenseNumber: license,
                NTN: "123",
                contactNumber: "123",
                address: "Addr"
            })
        });

        const res3 = await fetch(`${baseURL}/users/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: "dist2",
                email: "dist2@example.com",
                password: "password123",
                role: "distributor",
                companyName: "D2",
                licenseNumber: license, // DUPLICATE
                NTN: "456",
                contactNumber: "456",
                address: "Addr"
            })
        });
        const data3 = await res3.json();
        if (res3.status === 400 && data3.message.includes("License Number already registered")) {
            console.log("PASSED: Expected error:", data3.message);
        } else {
            console.log("FAIL: Status:", res3.status, "Message:", data3.message);
        }

    } catch (error) {
        console.error("Test execution failed:", error.message);
    }
};

testValidation();
