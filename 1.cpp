#include<bits/stdc++.h>
using namespace std ;
bool check(vector<int>& vec) {
        vector<int> res = vec;
        sort(vec.begin(), vec.end());
        if (vec[0] > 0 && vec[0] == vec[2]) {
            return true;
        } else if (vec[0] > 0 && vec[0] == vec[1]) {
            if (vec[2] > 0) {
                return false;
            } else {
                return true;
            }
        } else if (vec[0] == 0 && vec[1] == vec[2]) {
            return true;
        } else if (vec[0] == 0 && vec[1] == 0 && vec[2]) {
            return true;
        }
        vec=res;
        return false;
    }

   int longestBalanced(string s) {
        int n = s.size();
        int low = 0;
        int high = n;

        int ans = 0;

        while (low < high) {
            int mid = low + (high - low) / 2;
            int i = 0, j = mid;

            vector<int> vec(3, 0);
            for (i; i < j; i++) {

                vec[s[i] - 'a']++;
            }

            if (check(vec)) {
                ans = max(ans, mid);
                low = mid;
                continue;
            }

            i++;

            while (j < n && i < n && i > 0 && j > 0) {

                vec[s[i - 1] - 'a']--;
                vec[s[j] - 'a']++;
                if (check(vec)) {
                    ans = max(ans, mid);
                    low = mid;
                    break;
                } else {
                    i++;
                    j++;
                }
            }
            cout<<low<<"-> "<<high<<endl;
            high = mid;
        }
        return ans;
    }
int main(){
 string s="abbac";
 int ans=longestBalanced(s);
 cout<<ans;
 
 }