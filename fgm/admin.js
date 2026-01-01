// admin.js - FGM Admin Control Logic (Fixed & Optimized)

const ADMIN_UID = "HCDjA2AimFdCLyIwBRQ7a71u7ey1";

// 1. آتھ آبزرور: ایڈمن بٹن کنٹرول
auth.onAuthStateChanged((user) => {
    const adminBtn = document.getElementById('admin-btn');
    if (user && user.uid === ADMIN_UID) {
        if (adminBtn) adminBtn.style.display = "block";
        console.log("🛡️ Admin Mode Active");
    } else {
        if (adminBtn) adminBtn.style.display = "none";
    }
});

// 2. پینڈنگ ٹرانزیکشنز لوڈ کرنا
function loadAdminPanel() {
    const container = document.getElementById('admin-pending-list');
    if (!container) return;

    container.innerHTML = `<p style="text-align:center;">Checking database for requests...</p>`;

    // '.on' استعمال کرنے سے یہ لائیو اپ ڈیٹ ہوگا
    database.ref('users').on('value', (snapshot) => {
        let html = '';
        let foundAny = false;

        snapshot.forEach((userSnapshot) => {
            const userId = userSnapshot.key;
            const userData = userSnapshot.val();
            
            // والٹ ہسٹری چیک کریں
            const history = userData.wallet_history;

            if (history) {
                // ٹرانزیکشنز کو ریورس ترتیب میں دکھانے کے لیے (نئی پہلے)
                const keys = Object.keys(history).reverse(); 
                
                keys.forEach((txKey) => {
                    const tx = history[txKey];
                    
                    if (tx.status === "Pending") {
                        foundAny = true;
                        const isDeposit = tx.type === "Deposit";
                        const copyLabel = isDeposit ? "Tx Hash" : "User Wallet";

                        // تفصیلات کو صاف کریں
                        let cleanInfo = tx.detail ? tx.detail
                            .replace("Hash: ", "").replace("To Ronin: ", "")
                            .replace("From: ", "").replace("To: ", "")
                            .trim() : "No Detail";

                        const txTime = tx.date || (tx.timestamp ? new Date(tx.timestamp).toLocaleString() : "No Date");

                        html += `
                            <div class="admin-card" style="background: white; border: 1px solid #ddd; padding: 15px; border-radius: 12px; margin-bottom: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <strong style="color:#2c3e50;">👤 ${userData.username || 'Farmer'}</strong>
                                    <span style="background: ${isDeposit ? '#d4edda' : '#fff3cd'}; color: ${isDeposit ? '#155724' : '#856404'}; padding: 4px 8px; border-radius: 5px; font-size: 10px; font-weight: bold;">
                                        ${tx.type.toUpperCase()}
                                    </span>
                                </div>
                                <p style="font-size: 11px; color: #888; margin: 5px 0;">🕒 ${txTime}</p>
                                
                                <div style="background: #f8f9fa; padding: 10px; border-radius: 8px; margin: 10px 0; border: 1px solid #eee;">
                                    <small style="color:#666;"><b>${copyLabel}:</b></small>
                                    <div style="display: flex; gap: 8px; align-items: center; margin-top: 3px;">
                                        <code style="word-break: break-all; font-size: 11px; flex: 1; color: #e83e8c;">${cleanInfo}</code>
                                        <button onclick="copyAdminData('${cleanInfo}')" style="background: #3498db; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 10px;">Copy</button>
                                    </div>
                                </div>
                                
                                <p style="margin: 10px 0;"><b>💰 Amount:</b> <span style="color:#27ae60; font-weight:bold;">${tx.amount}</span></p>
                                
                                <div style="display: flex; gap: 10px; margin-top: 10px;">
                                    <button onclick="approveTransaction('${userId}', '${txKey}', '${tx.amount}', '${tx.type}')" style="flex: 2; background: #2ecc71; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer;">Approve</button>
                                    <button onclick="rejectTransaction('${userId}', '${txKey}')" style="flex: 1; background: #e74c3c; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer;">Reject</button>
                                    <button onclick="banPlayer('${userId}')" style="background: #000; color: white; border: none; padding: 10px; border-radius: 6px; cursor: pointer;">🚫</button>
                                </div>
                            </div>
                        `;
                    }
                });
            }
        });
        container.innerHTML = foundAny ? html : `<div style="text-align:center; padding: 40px; color: #999;">
            <div style="font-size: 40px; margin-bottom: 10px;">✅</div>
            <p>All caught up! No pending requests.</p>
        </div>`;
    });
}


// admin.js کے 'approveTransaction' فنکشن میں یہ تبدیلی کریں:

window.approveTransaction = function(playerUID, txKey, amountStr, type) {
    if (!confirm(`Are you sure you want to confirm ${amountStr} for this player?`)) return;

    const amount = parseFloat(amountStr);
    const userRef = database.ref(`users/${playerUID}`);

    userRef.once('value').then((snapshot) => {
        const userData = snapshot.val();
        if (!userData) return alert("❌ Player data not found!");

        const updates = {};
        const isDeposit = type === "Deposit";
        
        // 1. ٹرانزیکشن اسٹیٹس اپ ڈیٹ کریں
        updates[`wallet_history/${txKey}/status`] = "Confirmed";

        // 2. اگر ڈپازٹ ہے تو بیلنس بڑھائیں
        if (isDeposit) {
            const currentUSDC = parseFloat(userData.usdc || 0);
            updates[`usdc`] = currentUSDC + amount;
        }

        // 3. 🔔 لائیو نوٹیفیکیشن (پلیئر کو پاپ اپ دکھانے کے لیے)
        // یہ نوٹیفیکیشن 'checkForAdminRewards' کے ذریعے کھلاڑی کی اسکرین پر آئے گا
        updates[`notifications/new_reward`] = {
            amount: amountStr,
            type: isDeposit ? "Deposit Confirmed" : "Withdrawal Confirmed",
            reason: isDeposit ? "Your deposit has been verified and added to your wallet." : "Your withdrawal request has been processed.",
            timestamp: Date.now(),
            isRead: false
        };

        // 4. ڈیٹا بیس اپ ڈیٹ کریں
        return userRef.update(updates);
    }).then(() => {
        alert("✔️ Transaction Approved & Notification Sent!");
        // ایڈمن پینل ریفریش کرنے کی ضرورت نہیں کیونکہ ہم '.on' استعمال کر رہے ہیں
    }).catch(e => {
        alert("❌ Error: " + e.message);
    });
};


// 4. ریوارڈ بھیجنا (With Notification Logic)
window.sendRewardToPlayer = function() {
    console.log("🎁 sendRewardToPlayer function called");

    const targetUID = document.getElementById('reward-uid').value.trim();
    const type = document.getElementById('reward-type').value; 
    const amount = parseFloat(document.getElementById('reward-amount').value);
    const itemName = document.getElementById('reward-item-name').value.trim();

    // بنیادی چیک
    if (!targetUID) return alert("❌ Please enter Player UID!");
    if (isNaN(amount) || amount <= 0) return alert("❌ Please enter a valid Amount!");

    // 💬 وجہ پوچھنے کا باکس (یہ کھلاڑی کے پاپ اپ میں نظر آئے گا)
    const reason = prompt("Enter reward reason (This will show in player's popup):", "Official Gift");
    
    if (reason === null) {
        console.log("❌ Reward cancelled by admin.");
        return;
    }

    const userRef = database.ref(`users/${targetUID}`);
    
    userRef.once('value').then((snapshot) => {
        if (!snapshot.exists()) return alert("❌ Player Not Found in Database!");
        
        const userData = snapshot.val();
        const updates = {};
        const finalType = type === 'item' ? itemName : type;

        // 💰 بیلنس اپ ڈیٹ کی لاجک
        if (type === 'item') {
            const currentItem = (userData.inventory && userData.inventory[itemName]) || 0;
            updates[`inventory/${itemName}`] = currentItem + amount;
        } else {
            const currentVal = parseFloat(userData[type] || 0);
            updates[type] = currentVal + amount;
        }

        // 🔔 لائیو پاپ اپ نوٹیفکیشن لاجک
        // گیم کی فائل (game.js) میں موجود لسنر اس 'new_reward' ڈیٹا کو دیکھ کر پاپ اپ دکھائے گا
        updates[`notifications/new_reward`] = {
            amount: amount,
            type: finalType.toUpperCase(),
            reason: reason,
            timestamp: Date.now(),
            isRead: false // 👈 اس کے 'false' ہونے پر ہی پاپ اپ ٹرگر ہوگا
        };

        // ڈیٹا بیس میں اپ ڈیٹ کریں
        userRef.update(updates).then(() => {
            alert(`✅ Success! Reward & Live Popup sent to: ${targetUID}`);
            console.log("✅ Database updated with live notification.");
        }).catch(err => alert("❌ Update Error: " + err.message));
    });
};


window.sendGlobalReward = function() {
    const type = document.getElementById('reward-type').value;
    const amount = parseFloat(document.getElementById('reward-amount').value);
    const itemName = document.getElementById('reward-item-name').value.trim();

    if (isNaN(amount) || amount <= 0) return alert("Invalid Amount!");

    // 💬 گلوبل میسج پوچھیں
    const reason = prompt("Enter Global Message (Reason):", "Celebration Gift for all Farmers!");
    if (reason === null) return;

    if (!confirm(`Are you sure? This will send ${amount} and your message to EVERYONE!`)) return;

    database.ref('users').once('value', (snapshot) => {
        const updates = {};
        const finalType = type === 'item' ? itemName : type;

        snapshot.forEach((child) => {
            const uid = child.key;
            const userData = child.val();
            
            // بیلنس اپ ڈیٹ
            if (type === 'item') {
                const current = (userData.inventory && userData.inventory[itemName]) || 0;
                updates[`users/${uid}/inventory/${itemName}`] = current + amount;
            } else {
                const current = parseFloat(userData[type] || 0);
                updates[`users/${uid}/${type}`] = current + amount;
            }

            // 🔔 ہر پلیئر کے لیے پاپ اپ نوٹیفکیشن
            updates[`users/${uid}/notifications/new_reward`] = {
                amount: amount,
                type: finalType,
                reason: reason,
                timestamp: Date.now(),
                isRead: false
            };
        });

        database.ref().update(updates).then(() => alert("🌍 Global Reward & Message sent to all players!"));
    });
};


function adminGiveVIP() {
    const uid = document.getElementById('admin-vip-uid').value.trim();
    const months = parseInt(document.getElementById('admin-vip-months').value);
    
    if (!uid) { alert("Please enter Player UID!"); return; }

    const durationInMs = months * 30 * 24 * 60 * 60 * 1000;
    const expiry = Date.now() + durationInMs;

    // فائر بیس میں براہِ راست اپ ڈیٹ کریں
    database.ref('users/' + uid).update({
        isVIP: true,
        vipExpiry: expiry,
        vipType: months
    }).then(() => {
        alert(`✅ Successfully granted ${months} months VIP to player: ${uid}`);
    }).catch(e => {
        alert("❌ Error: " + e.message);
    });
}
window.inspectPlayer = function() {
    const method = document.getElementById('inspect-method').value;
    const searchValue = document.getElementById('inspect-input').value.trim();
    const displayBox = document.getElementById('player-data-display');
    
    if (!searchValue) return alert("Please enter something to search!");

    let query;
    const usersRef = database.ref('users');

    if (method === 'uid') {
        query = usersRef.child(searchValue);
    } else if (method === 'email') {
        query = usersRef.orderByChild('email').equalTo(searchValue);
    } else if (method === 'username') {
        query = usersRef.orderByChild('username').equalTo(searchValue);
    }

    query.once('value').then((snapshot) => {
        let userData = null;
        let userUID = "";

        if (method === 'uid') {
            userData = snapshot.val();
            userUID = searchValue;
        } else {
            snapshot.forEach((childSnapshot) => {
                userData = childSnapshot.val();
                userUID = childSnapshot.key;
            });
        }

        if (!userData) {
            displayBox.style.display = "none";
            return alert("❌ No player found!");
        }

        displayBox.style.display = "block";
        document.getElementById('view-name').textContent = userData.username || "No Name";
        document.getElementById('view-uid').textContent = userUID;

        // ⭐ کھلاڑی کا لیول یہاں اپ ڈیٹ ہوگا
        document.getElementById('view-level').textContent = "Level " + (userData.playerLevel || 1);

        // VIP Status
        const isVIP = userData.isVIP || false;
        const expiry = userData.vipExpiry ? new Date(userData.vipExpiry).toLocaleDateString() : "N/A";
        document.getElementById('view-vip').innerHTML = isVIP 
            ? `<span style="color: #f1c40f; font-weight: bold;">👑 VIP (Expires: ${expiry})</span>` 
            : `<span style="color: #7f8c8d;">Standard Player</span>`;

        // Balances
        document.getElementById('view-balances').innerHTML = `
            💰 Coins: ${Math.floor(userData.coins || 0)} | 
            💎 FGM: ${(userData.fgm || 0).toFixed(2)} | 
            💵 USDC: $${(userData.usdc || 0).toFixed(2)}
        `;

        // Inventory
        const invDiv = document.getElementById('view-inventory');
        invDiv.innerHTML = "";
        if (userData.inventory) {
            for (const [item, amount] of Object.entries(userData.inventory)) {
                invDiv.innerHTML += `<span style="background: #e1e8ed; padding: 2px 8px; border-radius: 15px; border: 1px solid #ccc; font-size: 0.75rem;">${item}: ${amount}</span>`;
            }
        } else {
            invDiv.innerHTML = "Empty";
        }

    }).catch(err => alert("Search Error: " + err.message));
};
window.loadPendingTransactions = function() {
    const tableBody = document.getElementById('pending-transactions-table');
    if (!tableBody) return;

    tableBody.innerHTML = "<tr><td colspan='5'>Loading transactions...</td></tr>";

    // 'withdrawals' وہ جگہ ہے جہاں تمام کھلاڑیوں کی درخواستیں جمع ہوتی ہیں
    database.ref('withdrawals').once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            tableBody.innerHTML = "<tr><td colspan='5'>No pending transactions found.</td></tr>";
            return;
        }

        let html = '';
        snapshot.forEach((child) => {
            const data = child.val();
            const transId = child.key;

            // صرف وہ دکھائیں جو ابھی تک پینڈنگ (Pending) ہیں
            if (data.status === 'Pending' || data.status === 'pending') {
                html += `
                <tr>
                    <td>${data.username || 'User'}</td>
                    <td>${data.amount} ${data.type}</td>
                    <td style="font-size: 10px;">${data.address || 'N/A'}</td>
                    <td><span style="color: orange;">${data.status}</span></td>
                    <td>
                        <button onclick="approveTransaction('${transId}', '${data.uid}')" style="background:green; color:white; border:none; padding:5px; cursor:pointer;">✅</button>
                        <button onclick="rejectTransaction('${transId}', '${data.uid}')" style="background:red; color:white; border:none; padding:5px; cursor:pointer;">❌</button>
                    </td>
                </tr>`;
            }
        });

        tableBody.innerHTML = html || "<tr><td colspan='5'>All caught up! No pending tasks.</td></tr>";
    }).catch(err => {
        tableBody.innerHTML = "<tr><td colspan='5' style='color:red;'>Error loading data!</td></tr>";
        console.error(err);
    });
};

window.loadAdminStats = function() {
    database.ref('users').once('value').then((snapshot) => {
        let totalPlayers = 0;
        let totalVIPs = 0;
        let totalUSDC = 0;
        let totalFGM = 0;
        let totalCoins = 0;
        let totalBanned = 0;

        snapshot.forEach((child) => {
            const data = child.val();
            totalPlayers++;
            
            // VIP اور بین کا حساب
            if (data.isVIP) totalVIPs++;
            if (data.isBanned) totalBanned++;
            
            // تمام کرنسیوں کا مجموعہ
            totalUSDC += parseFloat(data.usdc || 0);
            totalFGM += parseFloat(data.fgm || 0);
            totalCoins += parseFloat(data.coins || 0);
        });

        // UI پر ڈیٹا اپ ڈیٹ کریں
        document.getElementById('stat-total-players').textContent = totalPlayers;
        document.getElementById('stat-total-vips').textContent = totalVIPs;
        document.getElementById('stat-total-usdc').textContent = `$${totalUSDC.toFixed(2)}`;
        document.getElementById('stat-total-fgm').textContent = totalFGM.toFixed(2);
        document.getElementById('stat-total-coins').textContent = Math.floor(totalCoins).toLocaleString();
        document.getElementById('stat-total-banned').textContent = totalBanned;
        
        console.log("📈 Admin Stats Updated Successfully");
    }).catch(err => console.error("Stats Load Error:", err));
};

let nameHTML = window.username;
if (window.isVIP) {
    nameHTML += `<span class="vip-badge-mini">VIP</span>`;
}
document.getElementById('prof-name').innerHTML = nameHTML;

// آئٹم ان پٹ کو چھپانے یا دکھانے کے لیے
function toggleItemInput() {
    const type = document.getElementById('reward-type').value;
    document.getElementById('reward-item-name').style.display = (type === 'item') ? 'block' : 'none';
}

// 👑 کسی بھی پلیر کو VIP کرنے کا فنکشن
window.adminSetVIPStatus = function() {
    const uid = document.getElementById('vip-admin-uid').value.trim();
    const days = parseInt(document.getElementById('vip-admin-duration').value); // اب یہاں دن لکھیں

    if (!uid) { 
        alert("Please enter Player UID!"); 
        return; 
    }

    if (isNaN(days)) {
        alert("Please enter a valid number of days!");
        return;
    }

    // 💬 کھلاڑی کے لیے پیغام
    const reason = prompt("Enter a message for the player:", days > 0 ? `Congratulations! You are now a VIP for ${days} day(s).` : "Your VIP status has been updated.");
    if (reason === null) return;

    // ⏳ دنوں کو ملی سیکنڈز میں تبدیل کرنا (Days * 24h * 60m * 60s * 1000ms)
    const durationInMs = days * 24 * 60 * 60 * 1000;
    
    let vipData = {
        isVIP: days > 0,
        vipType: days + " Days", // ریکارڈ کے لیے کہ کتنے دن دیے گئے
        vipExpiry: days > 0 ? Date.now() + durationInMs : 0
    };

    // 🔔 پاپ اپ نوٹیفکیشن
    vipData[`notifications/new_reward`] = {
        amount: days > 0 ? days + " DAYS" : "EXPIRED",
        type: "VIP STATUS",
        reason: reason,
        timestamp: Date.now(),
        isRead: false 
    };

    database.ref('users/' + uid).update(vipData)
        .then(() => {
            alert(`✅ VIP status & Popup sent for ${days} day(s) to user ${uid}`);
        })
        .catch(e => alert("❌ Error: " + e.message));
};


// 🎁 ریوارڈ بھیجنے کا فنکشن (حفاظتی چیک کے ساتھ)
function sendRewardWithCheck() {
    const uid = document.getElementById('reward-uid').value.trim();
    const type = document.getElementById('reward-type').value;
    const amountInput = document.getElementById('reward-amount').value;
    const amount = parseFloat(amountInput);
    const itemName = document.getElementById('reward-item-name').value.trim();

    if (!uid || (type !== 'isVIP' && isNaN(amount))) { 
        alert("Fill all fields correctly!");
        return; 
    }

    // 💬 پاپ اپ کے لیے وجہ
    const reason = prompt("Enter reward reason for player's popup:", "Official Admin Reward");
    if (reason === null) return;

    // ڈیٹا بیس سے تازہ ترین ڈیٹا حاصل کریں
    database.ref('users/' + uid).once('value').then(snap => {
        const data = snap.val();
        if (!data) throw new Error("Player not found!");

        let updates = {};
        let finalTypeForNotif = type === 'item' ? itemName : type;
        let finalAmountForNotif = amount;

        // 💰 بیلنس اپ ڈیٹ کی لاجک - یقینی بنائیں کہ سپیلنگ وہی ہیں جو گیم میں استعمال ہو رہی ہیں
        if (type === 'coins') updates['coins'] = (Number(data.coins) || 0) + amount;
        else if (type === 'fgm') updates['fgm'] = (Number(data.fgm) || 0) + amount;
        else if (type === 'usdc') updates['usdc'] = (Number(data.usdc) || 0) + amount;
        else if (type === 'energy') {
            const max = data.isVIP ? 1000 : 500;
            updates['energy'] = Math.min(max, (Number(data.energy) || 0) + amount);
        }
        else if (type === 'isVIP') {
            updates['isVIP'] = true;
            finalTypeForNotif = "VIP STATUS";
            finalAmountForNotif = "PRO";
        }
        else if (type === 'item') {
            let inv = data.inventory || {};
            inv[itemName] = (Number(inv[itemName]) || 0) + amount;
            updates['inventory'] = inv;
        }

        // 🔔 نوٹیفکیشن ڈیٹا (یہ گیم میں پاپ اپ دکھائے گا)
        updates[`notifications/new_reward`] = {
            amount: finalAmountForNotif,
            type: finalTypeForNotif.toUpperCase(),
            reason: reason,
            timestamp: Date.now(),
            isRead: false 
        };

        // 🚀 ایک ہی وقت میں بیلنس اور نوٹیفکیشن اپ ڈیٹ کریں
        return database.ref('users/' + uid).update(updates);
    }).then(() => {
        alert("✅ Success! Balance updated and Popup sent.");
    })
    .catch(err => alert("❌ Failed: " + err.message));
}


// 6. دیگر فنکشنز
window.copyAdminData = function(text) {
    navigator.clipboard.writeText(text).then(() => alert("✅ Copied!"));
};

window.rejectTransaction = function(playerUID, txKey) {
    if (!confirm("Reject?")) return;
    database.ref(`users/${playerUID}/wallet_history/${txKey}/status`).set("Rejected")
    .then(() => { alert("❌ Rejected."); loadAdminPanel(); });
};

window.banPlayer = function(playerUID) {
    if (!confirm("BAN this player?")) return;
    database.ref(`users/${playerUID}/isBanned`).set(true).then(() => { alert("🚫 Banned."); loadAdminPanel(); });
};

// Admin Panel Load Expose
window.loadAdminPanel = loadAdminPanel;
