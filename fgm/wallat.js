// wallat.js - Ronin & Exchange Core Logic (Final Fix)

// گلوبل ویری ایبلز
window.walletAddress = ""; 
window.usdc = 0; 
window.FGM_TO_USDC_RATE = 100; 
// wallat.js - Ronin Wallet Connection Logic

// گلوبل ویری ایبل تاکہ پوری گیم میں والٹ ایڈریس دستیاب ہو
window.walletAddress = ""; 

window.connectWallet = async function() {
    // 1. چیک کریں کہ کیا رونن والٹ براؤزر میں انسٹال ہے
    if (typeof window.ronin === 'undefined') {
        alert("Ronin Wallet not found! Please install Ronin Wallet extension.");
        window.open("https://wallet.skymavis.com/", "_blank");
        return;
    }

    const btn = document.getElementById('connect-wallet-btn');
    if (btn) {
        btn.textContent = "Connecting...";
        btn.disabled = true;
    }

    try {
        // 2. رونن والٹ سے اکاؤنٹ تک رسائی کی درخواست کریں
        const accounts = await window.ronin.provider.request({ method: 'eth_requestAccounts' });
        
        if (accounts.length > 0) {
            // 3. ایڈریس کو 'ronin:' فارمیٹ میں تبدیل کریں
            let addr = accounts[0];
            if (addr.startsWith("0x")) {
                addr = addr.replace("0x", "ronin:");
            }
            
            window.walletAddress = addr;
            console.log("✅ Wallet Connected:", window.walletAddress);

            // 4. UI اپ ڈیٹ کریں
            if (btn) {
                btn.textContent = `🟢 Ronin: ${window.walletAddress.slice(0, 8)}...`;
                btn.style.backgroundColor = "#1273ea"; // Ronin Blue
                btn.disabled = true; // ایک بار کنیکٹ ہونے پر بٹن لاک کر دیں
            }

            // 5. ٹرانزیکشن ہسٹری لوڈ کریں
            if (typeof window.renderTransactionHistory === 'function') {
                window.renderTransactionHistory();
            }

            alert("✅ Wallet connected successfully!");
        }
    } catch (error) {
        console.error("❌ Ronin connection failed:", error);
        alert("Connection failed! Please try again.");
        if (btn) {
            btn.textContent = "🔗 Connect Ronin Wallet";
            btn.disabled = false;
        }
    }
};

// 1. ڈپازٹ ایڈریس دکھانا (ShowDepositAddress Fix)
window.showDepositAddress = function() {
    const adminAddress = "ronin:07d99a9f9705df0936c9cfca596d1dabcb872d12";
    navigator.clipboard.writeText(adminAddress).then(() => {
        const userAction = confirm("Address Copied! Send USDC via Ronin Network and then click OK to submit Tx Hash.");
        if (userAction) {
            const amount = parseFloat(prompt("Enter the amount of USDC you sent:"));
            const hash = prompt("Enter Transaction Hash or your Ronin Address (Full):");

            if (isNaN(amount) || amount <= 0 || !hash) {
                alert("❌ Invalid details. Request not submitted.");
                return;
            }

            const user = auth.currentUser;
            if (user) {
                database.ref('users/' + user.uid + '/wallet_history').push({
                    type: "Deposit",
                    amount: `${amount.toFixed(2)} USDC`,
                    detail: hash.trim(),
                    status: "Pending",
                    timestamp: Date.now(),
                    date: new Date().toLocaleString()
                }).then(() => {
                    alert("✅ Deposit request submitted!");
                    window.renderTransactionHistory(); 
                });
            }
        }
    });
};
function confirmDeposit(amount, type) {
    const user = auth.currentUser;
    if (!user) return;

    // 1. ڈیٹا بیس میں بیلنس بڑھائیں
    const userRef = database.ref('users/' + user.uid);
    userRef.once('value').then((snapshot) => {
        let currentBalance = snapshot.val()[type] || 0;
        let newBalance = currentBalance + parseFloat(amount);

        // 2. کلاؤڈ پر اپ ڈیٹ کریں
        return userRef.update({ [type]: newBalance });
    }).then(() => {
        // 3. مقامی ویری ایبلز کو بھی فوراً اپ ڈیٹ کریں
        if (type === 'usdc') window.usdc += parseFloat(amount);
        if (type === 'coins') coins += parseFloat(amount);
        
        // 4. UI کو ریفریش کریں تاکہ ایکسچینج پیج پر نظر آئے
        updateUI();
        alert("✅ Deposit Confirmed! Your balance has been updated.");
    }).catch(e => console.error("Deposit Error:", e));
}

// 2. FGM سے USDC میں تبدیل کرنا (convertFGMtoUSDC Fix)
window.convertFGMtoUSDC = function() {
    const amountFGM = parseFloat(prompt(`Enter FGM (Rate: ${window.FGM_TO_USDC_RATE} FGM = 1 USDC):`));
    if (isNaN(amountFGM) || amountFGM < window.FGM_TO_USDC_RATE) {
        alert(`❌ Minimum conversion is ${window.FGM_TO_USDC_RATE} FGM.`);
        return;
    }

    if (window.fgm >= amountFGM) {
        const gainedUSDC = amountFGM / window.FGM_TO_USDC_RATE;
        window.fgm -= amountFGM;
        window.usdc = (window.usdc || 0) + gainedUSDC;

        window.addToHistory("Exchange", `${gainedUSDC.toFixed(2)} USDC`, "FGM to USDC", "Confirmed");

        if (typeof saveGameData === 'function') saveGameData();
        if (typeof updateUI === 'function') updateUI();
        alert(`✅ Success! You received ${gainedUSDC.toFixed(2)} USDC.`);
    } else {
        alert("❌ Insufficient FGM balance!");
    }
};
// wallat.js - USDC to FGM Conversion Logic

window.convertUSDCtoFGM = function() {
    // 1. رقم کی ان پٹ لینا
    const amountUSDC = parseFloat(prompt("Enter USDC amount to convert back to FGM:"));
    
    // 2. ویلیڈیشن (چیک کریں کہ رقم درست ہے)
    if (isNaN(amountUSDC) || amountUSDC <= 0) {
        alert("❌ Please enter a valid amount.");
        return;
    }

    // 3. بیلنس چیک (window.usdc کا استعمال کریں تاکہ game.js سے سنک رہے)
    if (window.usdc >= amountUSDC) {
        // ریٹ کے مطابق FGM کا حساب (1 USDC = 100 FGM)
        const gainedFGM = amountUSDC * window.FGM_TO_USDC_RATE;
        
        // 4. بیلنس اپ ڈیٹ کرنا
        window.usdc -= amountUSDC;
        window.fgm = (window.fgm || 0) + gainedFGM;

        // 5. ہسٹری میں محفوظ کرنا
        if (typeof window.addToHistory === 'function') {
            window.addToHistory("Exchange", `${gainedFGM.toFixed(2)} FGM`, "USDC to FGM", "Confirmed");
        }

        // 6. ڈیٹا بیس میں سیو کرنا اور UI اپ ڈیٹ کرنا
        if (typeof saveGameData === 'function') saveGameData();
        if (typeof updateUI === 'function') updateUI();

        alert(`✅ Success! You received ${gainedFGM.toFixed(2)} FGM.`);
    } else {
        alert("❌ Insufficient USDC balance in your game wallet!");
    }
};
// wallat.js - FGM to Coins Conversion Logic

window.buyCoinsWithFGM = function() {
    // 1. صارف سے FGM کی مقدار پوچھیں
    const fgmToSpend = parseFloat(prompt("Enter FGM amount to convert (Rate: 1 FGM = 100 Coins):"));

    // 2. ویلیڈیشن (درست مقدار چیک کریں)
    if (isNaN(fgmToSpend) || fgmToSpend <= 0) {
        alert("❌ Please enter a valid FGM amount.");
        return;
    }

    // 3. بیلنس چیک کریں (window.fgm کا استعمال کریں)
    if (window.fgm >= fgmToSpend) {
        // ریٹ کے مطابق کوئنز کا حساب (1 FGM = 100 Coins)
        const coinsToGain = fgmToSpend * 100;
        
        // 4. بیلنس اپ ڈیٹ کریں
        window.fgm -= fgmToSpend;
        window.coins = (window.coins || 0) + coinsToGain;

        // 5. ہسٹری میں ٹرانزیکشن محفوظ کریں
        if (typeof window.addToHistory === 'function') {
            window.addToHistory("Swap", `${coinsToGain} Coins`, "FGM to Coins", "Confirmed");
        }

        // 6. کلاؤڈ پر ڈیٹا سیو کریں اور UI اپ ڈیٹ کریں
        if (typeof saveGameData === 'function') saveGameData();
        if (typeof updateUI === 'function') updateUI();

        alert(`✅ Success! Converted ${fgmToSpend} FGM into ${coinsToGain} Coins.`);
    } else {
        alert("❌ Insufficient FGM balance!");
    }
};
// wallat.js میں یہ فنکشن شامل کریں یا ری پلیس کریں
window.handleUSDCWithdraw = function() {
    if (!window.walletAddress) {
        alert("Please connect Ronin Wallet first!");
        return;
    }

    const amountUSDC = parseFloat(prompt("Enter USDC amount to withdraw (Min: 5 USDC):"));
    if (isNaN(amountUSDC) || amountUSDC < 5) {
        alert("Minimum withdrawal is 5 USDC.");
        return;
    }

    // چیک کریں کہ گیم میں کتنا بیلنس ہے
    if (window.usdc >= amountUSDC) {
        if (!confirm(`Withdraw ${amountUSDC} USDC to ${window.walletAddress}?`)) return;

        const user = auth.currentUser;
        if (user) {
            database.ref('users/' + user.uid + '/wallet_history').push({
                type: "Withdraw",
                amount: `${amountUSDC.toFixed(2)} USDC`,
                detail: window.walletAddress,
                status: "Pending",
                timestamp: Date.now(),
                date: new Date().toLocaleString()
            }).then(() => {
                window.usdc -= amountUSDC; // بیلنس کم کریں
                if (typeof saveGameData === 'function') saveGameData();
                if (typeof updateUI === 'function') updateUI();
                alert("✅ Withdrawal request sent to Admin!");
            });
        }
    } else {
        alert("❌ Insufficient USDC balance!");
    }
};

// HTML بٹن میں نام چیک کریں: onclick="handleUSDCWithdraw()" ہونا چاہیے

// 3. ہسٹری میں ڈیٹا شامل کرنا (addToHistory Fix)
window.addToHistory = function(type, amount, detail, status = "Confirmed") {
    const user = auth.currentUser;
    if (!user) return;

    const newTx = {
        timestamp: Date.now(),
        date: new Date().toLocaleString(),
        type: type,
        amount: amount,
        detail: detail,
        status: status
    };

    database.ref('users/' + user.uid + '/wallet_history').push(newTx)
        .then(() => {
            console.log("Transaction saved!");
            window.renderTransactionHistory(); 
        });
};

// 4. ہسٹری رینڈر کرنا (Live View Fix)
window.renderTransactionHistory = function() {
    const container = document.getElementById('transaction-history-table-body');
    if (!container) return;

    auth.onAuthStateChanged((user) => {
        if (user) {
            database.ref('users/' + user.uid + '/wallet_history')
                .orderByChild('timestamp')
                .limitToLast(15)
                .on('value', (snapshot) => {
                    let html = '';
                    let data = [];
                    snapshot.forEach(child => { data.unshift(child.val()); });

                    data.forEach(tx => {
                        const statusColor = tx.status === 'Confirmed' ? '#2ecc71' : (tx.status === 'Rejected' ? '#e74c3c' : '#f1c40f');
                        html += `
                            <tr>
                                <td style="padding: 8px;">${tx.date}</td>
                                <td style="padding: 8px;"><b>${tx.type}</b></td>
                                <td style="padding: 8px;">${tx.amount}</td>
                                <td style="padding: 8px; color: ${statusColor}; font-weight: bold;">${tx.status}</td>
                            </tr>`;
                    });
                    container.innerHTML = html || '<tr><td colspan="4">No transactions yet.</td></tr>';
                });
        }
    });
};
